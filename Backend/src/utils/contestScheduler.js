
const Contest = require('../models/contest');
const { generateContests, generateContest } = require('./contestGenerator');
const { finalizeContest } = require('./contestFinalizer');

const scheduledTimers = new Map();
const scheduledStartTimers = new Map();

const processingContests = new Set();
const processingStarts = new Set();

// Schedule contest start
const scheduleContestStart = (contest) => {
    const contestId = contest._id.toString();

    if (scheduledStartTimers.has(contestId)) {
        clearTimeout(scheduledStartTimers.get(contestId));
    }

    const delay = new Date(contest.startTime).getTime() - Date.now();

    if (delay <= 0) {
        handleContestStart(contestId);
        return;
    }

    const timer = setTimeout(() => {
        handleContestStart(contestId);
    }, delay);

    scheduledStartTimers.set(contestId, timer);
};

// Handle contest start
const handleContestStart = async (contestId) => {
    if (processingStarts.has(contestId)) return;

    processingStarts.add(contestId);
    scheduledStartTimers.delete(contestId);

    try {
        const contest = await Contest.findById(contestId);

        if (!contest || contest.status !== 'upcoming') return;

        const now = Date.now();
        const startTime = new Date(contest.startTime).getTime();
        const endTime = new Date(contest.endTime).getTime();

        if (now < startTime) {
            scheduleContestStart(contest);
            return;
        }

        // Contest has already ended; do not mark it live.
        if (now >= endTime) return;

        await Contest.updateOne(
            {
                _id: contestId,
                status: 'upcoming'
            },
            {
                $set: { status: 'live' }
            }
        );

        console.log(`Contest is now LIVE: ${contest.title}`);

    } catch (error) {
        console.error('Contest start processing failed:', error);

        const retryTimer = setTimeout(() => {
            handleContestStart(contestId);
        }, 30000);

        scheduledStartTimers.set(contestId, retryTimer);

    } finally {
        processingStarts.delete(contestId);
    }
};

// Schedule contest finalization
const scheduleContestEnd = (contest) => {
    const contestId = contest._id.toString();

    if (scheduledTimers.has(contestId)) {
        clearTimeout(scheduledTimers.get(contestId));
    }

    const delay = new Date(contest.endTime).getTime() - Date.now();

    if (delay <= 0) {
        handleContestEnd(contestId);
        return;
    }

    const timer = setTimeout(() => {
        handleContestEnd(contestId);
    }, delay);

    scheduledTimers.set(contestId, timer);
};

// Schedule both start and end
const scheduleContest = (contest) => {
    scheduleContestStart(contest);
    scheduleContestEnd(contest);
};

// Retry generating the next contest independently
const scheduleNextContestRetry = (contestType) => {
    const retryKey = `next:${contestType}`;

    if (scheduledTimers.has(retryKey)) {
        clearTimeout(scheduledTimers.get(retryKey));
    }

    const timer = setTimeout(async () => {
        scheduledTimers.delete(retryKey);
        await generateAndScheduleNextContest(contestType);
    }, 30000);

    scheduledTimers.set(retryKey, timer);
};

// Generate and schedule the next contest
const generateAndScheduleNextContest = async (contestType) => {
    try {
        let nextContest = await generateContest(contestType);

        if (!nextContest) {
            nextContest = await Contest.findOne({
                contestType,
                status: { $in: ['upcoming', 'live'] },
                endTime: { $gt: new Date() }
            }).sort({ startTime: 1 });
        }

        if (nextContest) {
            scheduleContest(nextContest);
        } else {
            console.log(`Next ${contestType} contest not found. Retrying...`);
            scheduleNextContestRetry(contestType);
        }

    } catch (error) {
        console.error(`Next ${contestType} contest generation failed:`, error);
        scheduleNextContestRetry(contestType);
    }
};

// Handle contest end
const handleContestEnd = async (contestId) => {
    if (processingContests.has(contestId)) return;

    processingContests.add(contestId);
    scheduledTimers.delete(contestId);

    try {
        const contest = await Contest.findById(contestId);

        if (!contest) return;

        if (Date.now() < new Date(contest.endTime).getTime()) {
            scheduleContestEnd(contest);
            return;
        }

        const contestType = contest.contestType;

        await finalizeContest(contest);

        console.log(`Contest ended: ${contestType}`);

        await generateAndScheduleNextContest(contestType);

    } catch (error) {
        console.error('Contest end processing failed:', error);

        const retryTimer = setTimeout(() => {
            handleContestEnd(contestId);
        }, 30000);

        scheduledTimers.set(contestId, retryTimer);

    } finally {
        processingContests.delete(contestId);
    }
};

// Initialize scheduler when server starts
const initializeContestScheduler = async () => {
    try {
        await generateContests();

        const contests = await Contest.find({
            status: { $in: ['upcoming', 'live'] }
        }).sort({ startTime: 1 });

        for (const contest of contests) {
            const endTime = new Date(contest.endTime).getTime();

            if (endTime <= Date.now()) {
                await handleContestEnd(contest._id.toString());
            } else {
                scheduleContest(contest);
            }
        }

        console.log('Contest scheduler initialized successfully');

    } catch (error) {
        console.error('Contest scheduler initialization failed:', error);
    }
};

module.exports = {
    initializeContestScheduler,
    scheduleContestStart,
    scheduleContestEnd
};
