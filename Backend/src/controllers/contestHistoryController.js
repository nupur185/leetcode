
const ContestHistory = require('../models/contestHistory');

// 1. Get all completed contests
const getContestHistory = async (req, res) => {
    try {
        const histories = await ContestHistory.find()
            .select('contestKey title contestType startTime endTime leaderboard')
            .sort({ endTime: -1 });

        const contests = histories.map(contest => ({
            _id: contest._id,
            contestKey: contest.contestKey,
            title: contest.title,
            contestType: contest.contestType,
            startTime: contest.startTime,
            endTime: contest.endTime,
            participants: contest.leaderboard.length
        }));

        return res.status(200).json({
            success: true,
            totalContests: contests.length,
            contests
        });

    } catch (error) {
        console.error('Get contest history error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch contest history'
        });
    }
};


// 2. Get final leaderboard of a particular contest
const getFinalLeaderboard = async (req, res) => {
    try {
        const { contestKey } = req.params;

        const history = await ContestHistory.findOne({ contestKey })
            .select('-questionIds');

        if (!history) {
            return res.status(404).json({
                success: false,
                message: 'Contest history not found'
            });
        }

        return res.status(200).json({
            success: true,
            contest: {
                contestKey: history.contestKey,
                title: history.title,
                contestType: history.contestType,
                startTime: history.startTime,
                endTime: history.endTime
            },
            totalParticipants: history.leaderboard.length,
            leaderboard: history.leaderboard
        });

    } catch (error) {
        console.error('Get final leaderboard error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch final leaderboard'
        });
    }
};


// 3. Get logged-in user's contest history
const getMyContestHistory = async (req, res) => {
    try {
        const userId = req.result._id;

        const histories = await ContestHistory.find({
            'leaderboard.user': userId
        }).sort({ endTime: -1 });

        const myHistory = histories.map(contest => {
            const myResult = contest.leaderboard.find(
                entry => entry.user.toString() === userId.toString()
            );

            return {
                contestKey: contest.contestKey,
                title: contest.title,
                contestType: contest.contestType,
                startTime: contest.startTime,
                endTime: contest.endTime,
                rank: myResult.rank,
                score: myResult.score,
                finishTime: myResult.finishTime,
                submissionType: myResult.submissionType,
                totalParticipants: contest.leaderboard.length
            };
        });

        return res.status(200).json({
            success: true,
            totalContests: myHistory.length,
            history: myHistory
        });

    } catch (error) {
        console.error('Get my contest history error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch your contest history'
        });
    }
};

// 4. Get logged-in user's result in a particular contest
const getContestHistoryDetails = async (req, res) => {
    try {
        const { contestKey } = req.params;
        const userId = req.result._id;

        const history = await ContestHistory.findOne({ contestKey })
            .select('-questionIds');

        if (!history) {
            return res.status(404).json({
                success: false,
                message: 'Contest history not found'
            });
        }

        const myResult = history.leaderboard.find(
            entry => entry.user.toString() === userId.toString()
        );

        return res.status(200).json({
            success: true,
            contest: {
                contestKey: history.contestKey,
                title: history.title,
                contestType: history.contestType,
                startTime: history.startTime,
                endTime: history.endTime
            },
            participated: !!myResult,
            totalParticipants: history.leaderboard.length,
            result: myResult || null
        });

    } catch (error) {
        console.error('Get contest history details error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch contest history details'
        });
    }
};


module.exports = {
    getContestHistory,
    getFinalLeaderboard,
    getMyContestHistory,
    getContestHistoryDetails
};
