
const express = require('express');
const contestRouter = express.Router();
const { getFinalLeaderboard } = require('../controllers/contestHistoryController');
const {
    getMyContestHistory
} = require('../controllers/contestHistoryController');
const {
    getContestHistoryDetails
} = require('../controllers/contestHistoryController');

const {
    getContests,
    startContest
} = require('../controllers/contestController');

const {
    submitContestCode,
    finalSubmitContest
} = require('../controllers/contestSubmissionController');

// Use the same authentication middleware as your problem routes.
const userMiddleware = require('../middleware/userMiddleware');

contestRouter.get('/', userMiddleware, getContests);

contestRouter.post(
    '/:contestId/start',
    userMiddleware,
    startContest
);

contestRouter.post(
    '/:contestId/submit/:problemId',
    userMiddleware,
    submitContestCode
);

contestRouter.post(
    '/:contestId/final-submit',
    userMiddleware,
    finalSubmitContest
);

contestRouter.get('/history/:contestKey/leaderboard', userMiddleware, getFinalLeaderboard);
contestRouter.get(
    '/my-history',
    userMiddleware,
    getMyContestHistory
);

contestRouter.get(
    '/history/:contestKey/my-result',
    userMiddleware,
    getContestHistoryDetails
);

module.exports = contestRouter;
