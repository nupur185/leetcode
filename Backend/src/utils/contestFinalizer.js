
const ContestAttempt = require('../models/contestAttempt');
const ContestHistory = require('../models/contestHistory');
const User = require('../models/user');

const {
    getAllContestSessions,
    deleteContestSession
} = require('./contestRedis');

const getISTDateKey = (date) => {
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Kolkata',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).formatToParts(date);

    const values = {};

    parts.forEach(part => {
        values[part.type] = part.value;
    });

    return `${values.year}-${values.month}-${values.day}`;
};


const award28DayParticipationRewards = async (history, users) => {
    const todayKey = getISTDateKey(history.endTime);

    const today = new Date(`${todayKey}T00:00:00.000Z`);

    const userMap = new Map(
        users.map(user => [user._id.toString(), user])
    );

    const operations = [];

    for (const entry of history.leaderboard) {
        const user = userMap.get(entry.user.toString());

        if (!user) continue;

        const lastDate = user.lastContestParticipationDate;

        let newStreak = 1;

        if (lastDate) {
            const lastKey = getISTDateKey(lastDate);

            if (lastKey === todayKey) continue;

            const previousDay = new Date(`${lastKey}T00:00:00.000Z`);

            const difference = Math.round(
                (today.getTime() - previousDay.getTime()) /
                (1000 * 60 * 60 * 24)
            );

            if (difference <= 0) continue;

            newStreak = difference === 1
                ? user.contestParticipationStreak + 1
                : 1;
        }

        const update = {
            $set: {
                contestParticipationStreak: newStreak,
                lastContestParticipationDate: history.endTime
            }
        };

        const filter = {
            _id: user._id,
            lastContestParticipationDate: lastDate || null
        };

        // Every 28 consecutive participation days
        if (newStreak % 28 === 0) {
            const rewardKey = `28day:${todayKey}`;

            filter.contestRewardKeys = {
                $ne: rewardKey
            };

            update.$inc = {
                coin: 50
            };

            update.$addToSet = {
                contestRewardKeys: rewardKey
            };
        }

        operations.push({
            updateOne: {
                filter,
                update
            }
        });
    }

    if (operations.length > 0) {
        await User.bulkWrite(operations, { ordered: false });
    }

    console.log(`28-day participation rewards processed: ${history.contestKey}`);
};

const awardContestRankRewards = async (history) => {
    const rewardMap = {
        1: 100,
        2: 75,
        3: 50
    };

    const operations = history.leaderboard
        .filter(entry => rewardMap[entry.rank])
        .map(entry => {
            const rewardKey = `rank:${history.contestKey}`;

            return {
                updateOne: {
                    filter: {
                        _id: entry.user,
                        contestRewardKeys: { $ne: rewardKey }
                    },
                    update: {
                        $inc: {
                            coin: rewardMap[entry.rank]
                        },
                        $addToSet: {
                            contestRewardKeys: rewardKey
                        }
                    }
                }
            };
        });

    if (operations.length > 0) {
        await User.bulkWrite(operations, { ordered: false });
    }

    console.log(`Rank rewards processed: ${history.contestKey}`);
};

const finalizeContest = async (contest) => {
    try {
        const contestId = contest._id;
        const contestIdString = contestId.toString();

        console.log(`Finalizing contest: ${contest.title}`);

        // 1. Get all active Redis sessions
        const sessions = await getAllContestSessions(contestIdString);

        // 2. Create automatic attempts for users
        // who have not manually submitted
        for (const session of sessions) {
            const userId = session.userId;

            if (!userId) continue;

            const existingAttempt = await ContestAttempt.findOne({
                user: userId,
                contest: contestId
            });

            if (existingAttempt) continue;

            const answers = session.answers || {};

            const questionResults = contest.questions.map(question => {
                const problemId = question.problem.toString();
                const answer = answers[problemId];

                if (!answer || !answer.languages) {
                    return {
                        problem: question.problem,
                        language: null,
                        submittedCode: '',
                        status: 'not-submitted',
                        pointsAwarded: 0
                    };
                }

                const languageResults = Object.entries(answer.languages);

                // Prefer an accepted result if any language was accepted
    const acceptedResult = languageResults
        .filter(([, result]) => result.status === 'accepted')
        .sort((a, b) =>
            new Date(b[1].savedAt) - new Date(a[1].savedAt)
        )[0];

          // Otherwise, select the latest execution result
    const latestResult = [...languageResults].sort((a, b) =>
        new Date(b[1].savedAt) - new Date(a[1].savedAt)
    )[0];

    const [language, selectedResult] =
        acceptedResult || latestResult;

    const isAccepted =
        answer.accepted === true ||
        Boolean(acceptedResult);

                return {
                    problem: question.problem,
                    language: selectedResult?.language || language || null,
                    submittedCode: selectedResult?.code || '',
        status: isAccepted
            ? 'accepted'
            : selectedResult?.status || 'not-submitted',
        pointsAwarded: isAccepted
            ? question.points
            : 0
                };
            });

            const score = questionResults.reduce(
                (total, result) => total + result.pointsAwarded,
                0
            );

            // Auto-submit happens at contest end
            const finishTime = Math.max(
                0,
                Math.floor(
                    (new Date(contest.endTime).getTime() -
                    new Date(contest.startTime).getTime()) / 1000
                )
            );

            try {
                await ContestAttempt.create({
                    user: userId,
                    contest: contestId,
                    questionResults,
                    score,
                    finishTime,
                    submissionType: 'auto'
                });
            } catch (error) {
                // Another request/process may have created this attempt
                if (error.code !== 11000) {
                    throw error;
                }
            }
        }

        // 3. Fetch all finalized attempts
        const attempts = await ContestAttempt.find({
            contest: contestId
        }).sort({
            score: -1,
            finishTime: 1
        });

        // 4. Fetch user details
        const userIds = attempts.map(attempt => attempt.user);

        const users = await User.find({
            _id: { $in: userIds }
        }).select('firstName lastName emailId contestParticipationStreak lastContestParticipationDate');

        const userMap = new Map(
            users.map(user => [
                user._id.toString(),
                `${user.firstName || ''} ${user.lastName || ''}`.trim()
                    || user.emailId
            ])
        );

        // 5. Prepare ranked leaderboard
        const leaderboard = attempts.map((attempt, index) => ({
            user: attempt.user,
            username: userMap.get(attempt.user.toString()) || 'Unknown User',
            score: attempt.score,
            finishTime: attempt.finishTime,
            rank: index + 1,
            submissionType: attempt.submissionType
        }));

        // 6. Save permanent contest history
        // $setOnInsert makes this operation safe to retry.
        const history = await ContestHistory.findOneAndUpdate(
            { contestKey: contest.contestKey },
            {
                $setOnInsert: {
                    questionIds: contest.questions.map(q => q.problem),
                    contestKey: contest.contestKey,
                    title: contest.title,
                    contestType: contest.contestType,
                    startTime: contest.startTime,
                    endTime: contest.endTime,
                    leaderboard
                }
            },
            {
                new: true,
                upsert: true,
                setDefaultsOnInsert: true
            }
        );

        // 7. Verify history exists before deleting original records
        if (!history) {
            throw new Error('Contest history could not be verified');
        }

        const verifiedHistory = await ContestHistory.findOne({
            contestKey: contest.contestKey
        });

        if (!verifiedHistory) {
            throw new Error('Contest history verification failed');
        }
        // 8. Award rank-based coins
await awardContestRankRewards(verifiedHistory);
await award28DayParticipationRewards(verifiedHistory, users);

        // 8. Delete Redis sessions
        console.log("BEFORE REDIS CLEANUP");
        for (const session of sessions) {
            console.log("SESSION USER ID:", session.userId);
            if (session.userId) {
                await deleteContestSession(
                    contestIdString,
                    session.userId
                );
            }
        }

        // 9. Delete old attempts and contest only after history is saved
        await ContestAttempt.deleteMany({
            contest: contestId
        });

        await require('../models/contest').deleteOne({
            _id: contestId
        });

        console.log(`Contest finalized successfully: ${contest.title}`);

        return verifiedHistory;

    } catch (error) {
        console.error('Contest finalization failed:', error);
        throw error;
    }
};

module.exports = { finalizeContest };
