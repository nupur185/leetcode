
const ContestAttempt = require('../models/contestAttempt');
const ContestHistory = require('../models/contestHistory');
const User = require('../models/user');

const {
    getAllContestSessions,
    deleteContestSession
} = require('./contestRedis');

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

                if (!answer) {
                    return {
                        problem: question.problem,
                        language: null,
                        submittedCode: '',
                        status: 'not-submitted',
                        pointsAwarded: 0
                    };
                }

                const allowedStatuses = [
                    'accepted',
                    'wrong-answer',
                    'runtime-error',
                    'compilation-error',
                    'time-limit-exceeded'
                ];

                const status = allowedStatuses.includes(answer.status)
                    ? answer.status
                    : 'not-submitted';

                return {
                    problem: question.problem,
                    language: answer.language || null,
                    submittedCode: answer.code || '',
                    status,
                    pointsAwarded:
                        status === 'accepted' ? question.points : 0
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
        }).select('firstName lastName emailId');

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
