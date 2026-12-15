
const Contest = require('../models/contest');
const Problem = require('../models/problem');
const ContestAttempt = require('../models/contestAttempt');
const { deleteContestSession } = require('../utils/contestRedis');

const {
    getContestSession,
    updateContestSession
} = require('../utils/contestRedis');

const { runContestCode } = require('../utils/contestCodeRunner');

const submitContestCode = async (req, res) => {
    try {
        const userId = req.result._id;
        const { contestId, problemId } = req.params;
        const { code, language } = req.body;

        if (!code || !language) {
            return res.status(400).json({
                success: false,
                message: 'Code and language are required'
            });
        }

        // Check contest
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

        // Check whether problem belongs to this contest
        const contestQuestion = contest.questions.find(
            q => q.problem.toString() === problemId
        );

        if (!contestQuestion) {
            return res.status(400).json({
                success: false,
                message: 'Problem does not belong to this contest'
            });
        }

        // Check Redis session
        const session = await getContestSession(contestId, userId);

        if (!session) {
            return res.status(400).json({
                success: false,
                message: 'Contest session not found. Start the contest first.'
            });
        }

        // Fetch problem including hidden test cases (backend only)
        const problem = await Problem.findById(problemId);

        if (!problem) {
            return res.status(404).json({
                success: false,
                message: 'Problem not found'
            });
        }

        // Execute code
        const normalizedLanguage = language === 'c++' ? 'cpp' : language;
        const result = await runContestCode(
            problem,
            code,
            normalizedLanguage
        );

        const pointsAwarded =
            result.status === 'accepted'
                ? contestQuestion.points
                : 0;

        // Save latest result in Redis
        const updatedSession = await updateContestSession(
            contestId,
            userId,
            {
                answers: {
                    [problemId]: {
                        code,
                        language,
                        status: result.status,
                        pointsAwarded,
                        testCasesPassed: result.testCasesPassed,
                        totalTestCases: result.totalTestCases,
                        runtime: result.runtime,
                        memory: result.memory,
                        errorMessage: result.errorMessage
                    }
                }
            },
            contest.endTime
        );

        if (!updatedSession) {
            return res.status(400).json({
                success: false,
                message: 'Contest session expired'
            });
        }

        // Calculate current score from latest answers
        const score = Object.values(updatedSession.answers)
            .reduce((total, answer) => {
                return total + (answer.pointsAwarded || 0);
            }, 0);

        return res.status(200).json({
            success: true,
            message: 'Code evaluated successfully',
            result: {
                status: result.status,
                testCasesPassed: result.testCasesPassed,
                totalTestCases: result.totalTestCases,
                runtime: result.runtime,
                memory: result.memory,
                errorMessage: result.errorMessage,
                pointsAwarded,
                currentScore: score
            }
        });

    } catch (error) {
        console.error('Contest code submission error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to evaluate contest code'
        });
    }
};


const finalSubmitContest = async (req, res) => {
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

        if (
            now < contest.startTime ||
            now >= contest.endTime
        ) {
            return res.status(400).json({
                success: false,
                message: 'Contest is not active'
            });
        }

        // Check if already submitted
        const existingAttempt = await ContestAttempt.findOne({
            user: userId,
            contest: contestId
        });

        if (existingAttempt) {
            return res.status(400).json({
                success: false,
                message: 'Contest already submitted'
            });
        }

        // Get Redis session
        const session = await getContestSession(
            contestId,
            userId
        );

        if (!session) {
            return res.status(400).json({
                success: false,
                message: 'Contest session not found'
            });
        }

        const answers = session.answers || {};

        // Prepare final question results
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

            const status = answer.status;

            const allowedStatuses = [
                'accepted',
                'wrong-answer',
                'runtime-error',
                'compilation-error',
                'time-limit-exceeded'
            ];

            const finalStatus = allowedStatuses.includes(status)
                ? status
                : 'not-submitted';

            return {
                problem: question.problem,
                language: answer.language || null,
                submittedCode: answer.code || '',
                status: finalStatus,
                pointsAwarded:
                    finalStatus === 'accepted'
                        ? question.points
                        : 0
            };
        });

        const score = questionResults.reduce(
            (total, result) => total + result.pointsAwarded,
            0
        );

        // Finish time is measured from contest start
        const finishTime = Math.max(
            0,
            Math.floor(
                (now.getTime() - new Date(contest.startTime).getTime()) / 1000
            )
        );

        // Save final attempt in MongoDB
        const attempt = await ContestAttempt.create({
            user: userId,
            contest: contestId,
            questionResults,
            score,
            finishTime,
            submissionType: 'manual'
        });

        // Delete Redis session only after successful DB save
        await deleteContestSession(contestId, userId);

        return res.status(201).json({
            success: true,
            message: 'Contest submitted successfully',
            result: {
                score: attempt.score,
                finishTime: attempt.finishTime,
                submissionType: attempt.submissionType,
                questionResults: attempt.questionResults
            }
        });

    } catch (error) {
        console.error('Final contest submission error:', error);

        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'Contest already submitted'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Failed to submit contest'
        });
    }
};



module.exports = {
    submitContestCode,
    finalSubmitContest
};
