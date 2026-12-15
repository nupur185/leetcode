
const Contest = require('../models/contest');
const Problem = require('../models/problem');

const {
    createContestSession,
    getContestSession
} = require('../utils/contestRedis');

// Get all upcoming and live contests
const getContests = async (req, res) => {
    try {
        const contests = await Contest.find({
            status: { $in: ['upcoming', 'live'] }
        })
        .select('-questions.problem')
        .sort({ startTime: 1 });

        res.status(200).json({
            success: true,
            contests
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch contests'
        });
    }
};


// Start or resume contest
const startContest = async (req, res) => {
    try {
        const userId = req.result._id;
        const { contestId } = req.params;

        const contest = await Contest.findById(contestId);

        if (!contest) {
            return res.status(404).json({
                success: false,
                message: 'Contest not found'
            });
        }

        const now = new Date();

        if (now < contest.startTime || now >= contest.endTime) {
            return res.status(400).json({
                success: false,
                message: 'Contest is not active'
            });
        }

        console.log(
    "RAW CONTEST QUESTIONS:",
    JSON.stringify(contest.questions, null, 2)
);

        // Check if user already has a final attempt
        const ContestAttempt = require('../models/contestAttempt');

        const existingAttempt = await ContestAttempt.findOne({
            user: userId,
            contest: contestId
        });

        if (existingAttempt) {
            return res.status(400).json({
                success: false,
                message: 'You have already submitted this contest'
            });
        }

        // Resume existing Redis session
        let session = await getContestSession(contestId, userId);

        if (!session) {
            const sessionData = {
                userId: userId.toString(),
                contestId: contestId.toString(),
                answers: {}
            };

            session = await createContestSession(
                contestId,
                userId,
                sessionData,
                contest.endTime
            );
        }

        // Fetch question details without hidden test cases
        const questionIds = contest.questions.map(
            question => question.problem
        );

        const problems = await Problem.find({
            _id: { $in: questionIds }
        }).select(
            'title description difficulty tags visibleTestCases startCode'
        );

console.log("RAW CONTEST QUESTIONS:", contest.questions);

        const questionData = contest.questions.map(question => {
            const problem = problems.find(
                p => p._id.toString() === question.problem.toString()
            );

            return {
                problemId: question.problem,
                points: question.points,
                difficulty: question.difficulty,
                problem
            };
        });

        console.log("QUESTION DATA:", questionData);

        res.status(200).json({
            success: true,
            contest: {
                _id: contest._id,
                title: contest.title,
                startTime: contest.startTime,
                endTime: contest.endTime
            },
            questions: questionData,
            session
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Unable to start contest'
        });
    }
};

module.exports = {
    getContests,
    startContest
};
