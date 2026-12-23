
const redisClient = require('../config/redis');

// Redis key for a user's active contest session
const getSessionKey = (contestId, userId) => {
    return `contest:session:${contestId}:${userId}`;
};

// Create a new contest session
const createContestSession = async (
    contestId,
    userId,
    sessionData,
    endTime
) => {
    const key = getSessionKey(contestId, userId);

    // Keep session until contest ends + 24 hours as backup
    const ttl = Math.max(
        60,
        Math.ceil((new Date(endTime).getTime() - Date.now()) / 1000) + 86400
    );

    const session = {
        userId,
        contestId,
        startedAt: new Date().toISOString(),
        answers: {},
        ...sessionData
    };

const result = await redisClient.set(
    key,
    JSON.stringify(session),
    { EX: ttl, NX: true }
);

if (result === 'OK') {
    return session;
}

return await getContestSession(contestId, userId);
};

// Get an existing session (for resume)
const getContestSession = async (contestId, userId) => {
    const key = getSessionKey(contestId, userId);

    const data = await redisClient.get(key);

    return data ? JSON.parse(data) : null;
};

const getAllContestSessions = async (contestId) => {
    const pattern = `contest:session:${contestId}:*`;

    const sessions = [];

    for await (const keys of redisClient.scanIterator({
        MATCH: pattern,
        COUNT: 100
    })) {
        for (const key of keys) {
            const sessionData = await redisClient.get(key);

            if (sessionData) {
                try {
                    sessions.push(JSON.parse(sessionData));
                } catch (error) {
                    console.error(`Invalid session data for key: ${key}`, error);
                }
            }
        }
    }

    return sessions;
};

// Update session progress
const updateContestSession = async (
    contestId,
    userId,
    updates,
    endTime
) => {
    const key = getSessionKey(contestId, userId);

    const existing = await getContestSession(contestId, userId);

    if (!existing) {
        return null;
    }

    const updatedAnswers = { ...existing.answers };

if (updates.answers) {
    for (const [problemId, newAnswer] of Object.entries(updates.answers)) {
        const existingAnswer = updatedAnswers[problemId] || {};

        updatedAnswers[problemId] = {
    ...existingAnswer,
    ...newAnswer,
    accepted:
        existingAnswer.accepted === true ||
        newAnswer.accepted === true,
    acceptedAt:
        existingAnswer.acceptedAt ||
        newAnswer.acceptedAt ||
        null,
    languages: {
        ...(existingAnswer.languages || {}),
        ...(newAnswer.languages || {})
    }
};
    }
}


    // const updatedSession = {
    //     ...existing,
    //     ...updates,
    //     answers: {
    //         ...existing.answers,
    //         ...(updates.answers || {})
    //     }
    // };

    const updatedSession = {
    ...existing,
    ...updates,
    answers: updatedAnswers
};

    const ttl = Math.max(
        60,
        Math.ceil((new Date(endTime).getTime() - Date.now()) / 1000) + 86400
    );

    await redisClient.set(
        key,
        JSON.stringify(updatedSession),
        { EX: ttl }
    );

    return updatedSession;
};

// Delete session after final submission
const deleteContestSession = async (contestId, userId) => {
    const key = getSessionKey(contestId, userId);
console.log("DELETING REDIS KEY:", key);
    return await redisClient.del(key);
};

module.exports = {
    createContestSession,
    getContestSession,
    updateContestSession,
    deleteContestSession,
    getAllContestSessions
};
