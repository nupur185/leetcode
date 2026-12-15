
const Contest = require('../models/contest');
const { generateContests, generateContest } = require('./contestGenerator');
const { finalizeContest } = require('./contestFinalizer');

const scheduledTimers = new Map();
const processingContests = new Set();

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

        // If generation returns null, check whether the next contest
        // already exists in the database.
        if (!nextContest) {
            nextContest = await Contest.findOne({
                contestType,
                status: { $in: ['upcoming', 'live'] },
                endTime: { $gt: new Date() }
            }).sort({ startTime: 1 });
        }

        if (nextContest) {
            scheduleContestEnd(nextContest);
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
    if (processingContests.has(contestId)) {
        return;
    }

    processingContests.add(contestId);
    scheduledTimers.delete(contestId);

    try {
        const contest = await Contest.findById(contestId);

        if (!contest) {
            return;
        }

        // Do not finalize before the actual end time
        if (Date.now() < new Date(contest.endTime).getTime()) {
            scheduleContestEnd(contest);
            return;
        }

        const contestType = contest.contestType;

        // Save leaderboard and clean up old contest data
        await finalizeContest(contest);

        console.log(`Contest ended: ${contestType}`);

        // Generate next contest independently.
        // If this fails, it will retry without needing the old contest.
        await generateAndScheduleNextContest(contestType);

    } catch (error) {
        console.error('Contest end processing failed:', error);

        // Retry finalization after 30 seconds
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
        // Ensure initial contests exist
        await generateContests();

        const contests = await Contest.find({
            status: { $in: ['upcoming', 'live'] }
        }).sort({ startTime: 1 });

        for (const contest of contests) {
            const endTime = new Date(contest.endTime).getTime();

            if (endTime <= Date.now()) {
                await handleContestEnd(contest._id.toString());
            } else {
                scheduleContestEnd(contest);
            }
        }

        console.log('Contest scheduler initialized successfully');

    } catch (error) {
        console.error('Contest scheduler initialization failed:', error);
    }
};

module.exports = {
    initializeContestScheduler,
    scheduleContestEnd
};
