
const User = require('../models/user');
const Problem = require('../models/problem');
const Submission = require('../models/submission');
const ContestHistory = require('../models/contestHistory');

// Get IST midnight
const getISTDayStart = (date = new Date()) => {
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Kolkata',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).formatToParts(date);

    const year = Number(parts.find(p => p.type === 'year').value);
    const month = Number(parts.find(p => p.type === 'month').value);
    const day = Number(parts.find(p => p.type === 'day').value);

    return new Date(
        Date.UTC(year, month - 1, day) - (5.5 * 60 * 60 * 1000)
    );
};

// Generate last 365 calendar dates
const getLast365Days = (startDate) => {
    const dates = [];

    const year = Number(
        new Intl.DateTimeFormat('en', {
            timeZone: 'Asia/Kolkata',
            year: 'numeric'
        }).format(startDate)
    );

    const month = Number(
        new Intl.DateTimeFormat('en', {
            timeZone: 'Asia/Kolkata',
            month: '2-digit'
        }).format(startDate)
    );

    const day = Number(
        new Intl.DateTimeFormat('en', {
            timeZone: 'Asia/Kolkata',
            day: '2-digit'
        }).format(startDate)
    );

    const start = new Date(Date.UTC(year, month - 1, day));

    for (let i = 0; i < 365; i++) {
        const current = new Date(start);
        current.setUTCDate(start.getUTCDate() + i);
        dates.push(current.toISOString().slice(0, 10));
    }

    return dates;
};

const getProfileRank = async (userId) => {
    const users = await User.find({ role: 'user' })
        .select('_id problemSolved createdAt')
        .lean();

    const problems = await Problem.find()
        .select('_id difficulty')
        .lean();

    const problemMap = new Map(
        problems.map(problem => [
            problem._id.toString(),
            problem.difficulty
        ])
    );

    const rankings = users.map(user => {
        const stats = {
            totalSolved: 0,
            hard: 0,
            medium: 0
        };

        user.problemSolved.forEach(id => {
            const difficulty = problemMap.get(id.toString());

            if (difficulty) {
                stats.totalSolved++;

                if (difficulty === 'hard') stats.hard++;
                if (difficulty === 'medium') stats.medium++;
            }
        });

        return {
            userId: user._id.toString(),
            ...stats,
            createdAt: user.createdAt
        };
    });

    rankings.sort((a, b) =>
        b.totalSolved - a.totalSolved ||
        b.hard - a.hard ||
        b.medium - a.medium ||
        new Date(a.createdAt) - new Date(b.createdAt)
    );

    const index = rankings.findIndex(
        user => user.userId === userId.toString()
    );

    return index === -1 ? null : index + 1;
};

const getContestRank = async (userId) => {
    const users = await User.find({ role: 'user' })
        .select('_id createdAt')
        .lean();

    const contestHistories = await ContestHistory.find()
        .select('leaderboard')
        .lean();

    const contestStats = new Map();

    users.forEach(user => {
        contestStats.set(user._id.toString(), {
            userId: user._id.toString(),
            totalScore: 0,
            totalContests: 0,
            createdAt: user.createdAt
        });
    });

    contestHistories.forEach(contest => {
        contest.leaderboard.forEach(entry => {
            const userId = entry.user.toString();
            const stats = contestStats.get(userId);

            if (stats) {
                stats.totalScore += entry.score;
                stats.totalContests++;
            }
        });
    });

    const rankings = Array.from(contestStats.values());

    rankings.sort((a, b) =>
        b.totalScore - a.totalScore ||
        b.totalContests - a.totalContests ||
        new Date(a.createdAt) - new Date(b.createdAt)
    );

    const index = rankings.findIndex(
        user => user.userId === userId.toString()
    );

    return index === -1 ? null : index + 1;
};

const getUserProgress = async (req, res) => {
    try {
        const userId = req.result._id;

        const user = await User.findById(userId).select(
            'problemSolved coin currentStreak longestStreak orders contestParticipationStreak lastContestParticipationDate'
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const solvedIds = user.problemSolved.map(id => id.toString());
        const solvedSet = new Set(solvedIds);

        // Fetch all problems
        const allProblems = await Problem.find()
            .select('title difficulty tags');

        const totalProblems = allProblems.length;

        const solvedProblems = allProblems.filter(problem =>
            solvedSet.has(problem._id.toString())
        );

        const totalSolved = solvedProblems.length;

        // Difficulty-wise progress
        const difficultyStats = {
            easy: { solved: 0, total: 0 },
            medium: { solved: 0, total: 0 },
            hard: { solved: 0, total: 0 }
        };

        // Topic-wise progress
        const topicMap = {};

        allProblems.forEach(problem => {
            const difficulty = problem.difficulty;

            difficultyStats[difficulty].total++;

            if (solvedSet.has(problem._id.toString())) {
                difficultyStats[difficulty].solved++;
            }

            (problem.tags || []).forEach(tag => {
                if (!topicMap[tag]) {
                    topicMap[tag] = {
                        solved: 0,
                        total: 0
                    };
                }

                topicMap[tag].total++;

                if (solvedSet.has(problem._id.toString())) {
                    topicMap[tag].solved++;
                }
            });
        });

        const topicStats = Object.entries(topicMap).map(
            ([topic, stats]) => ({
                topic,
                solved: stats.solved,
                total: stats.total,
                percentage: stats.total
                    ? Math.round((stats.solved / stats.total) * 100)
                    : 0
            })
        );

        // Submission statistics
        const submissionStatsResult = await Submission.aggregate([
            { $match: { userId: user._id } },
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);

        const submissionStats = {
            total: 0,
            accepted: 0,
            wrong: 0,
            error: 0,
            pending: 0,
            acceptanceRate: 0
        };

        submissionStatsResult.forEach(item => {
            submissionStats.total += item.count;

            if (submissionStats[item._id] !== undefined) {
                submissionStats[item._id] = item.count;
            }
        });

        submissionStats.acceptanceRate = submissionStats.total
            ? Math.round(
                (submissionStats.accepted / submissionStats.total) * 100
            )
            : 0;

        // Daily activity - last 365 days (IST)
        const activityStartDate = getISTDayStart(
            new Date(Date.now() - 364 * 24 * 60 * 60 * 1000)
        );

        const activityResult = await Submission.aggregate([
            {
                $match: {
                    userId: user._id,
                    createdAt: { $gte: activityStartDate }
                }
            },
            {
                $group: {
                    _id: {
                        $dateToString: {
                            format: '%Y-%m-%d',
                            date: '$createdAt',
                            timezone: 'Asia/Kolkata'
                        }
                    },
                    count: { $sum: 1 }
                }
            }
        ]);

        const activityMap = {};

        activityResult.forEach(item => {
            activityMap[item._id] = item.count;
        });

        const dailyActivity = getLast365Days(activityStartDate).map(date => ({
            date,
            count: activityMap[date] || 0
        }));

        // Contest statistics
        const contestHistories = await ContestHistory.find({
            'leaderboard.user': user._id
        }).select('contestType endTime');

        const contestStats = {
            totalAttempted: contestHistories.length,
            totalCompleted: contestHistories.length,
            daily: 0,
            weekly: 0,
            biweekly: 0,
            special: 0
        };

        contestHistories.forEach(contest => {
            if (contestStats[contest.contestType] !== undefined) {
                contestStats[contest.contestType]++;
            }
        });

        // Recent submissions
        const recentActivity = await Submission.find({
            userId: user._id
        })
            .select('problemId language status runtime memory createdAt testCasesPassed testCasesTotal')
            .populate('problemId', 'title difficulty')
            .sort({ createdAt: -1 })
            .limit(5)
            .lean();

        const profileRank = await getProfileRank(userId);
const contestRank = await getContestRank(userId);

        return res.status(200).json({
            success: true,

            problemStats: {
                totalProblems,
                totalSolved,
                totalUnsolved: totalProblems - totalSolved,
                difficulty: difficultyStats
            },

            // Rank calculation will be added later
            rankingStats: {
    profileRank,
    contestRank
},

            contestStats,

            coinStats: {
                balance: user.coin,
                totalOrders: user.orders.length
            },

            streakStats: {
                currentStreak: user.currentStreak,
                longestStreak: user.longestStreak,
                contestParticipationStreak: user.contestParticipationStreak,
    lastContestParticipationDate: user.lastContestParticipationDate
            },

            submissionStats,

            dailyActivity,

            topicStats,

            recentActivity
        });

    } catch (error) {
        console.error('Get user progress error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch user progress'
        });
    }
};


module.exports = { getUserProgress };
