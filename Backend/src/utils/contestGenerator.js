
const Contest = require('../models/contest');
const Problem = require('../models/problem');
const ContestHistory = require('../models/contestHistory');

// Contest schedules in IST
const CONTEST_SCHEDULES = {
    daily: { hour: 18, minute: 0 },
    weekly: { hour: 9, minute: 0 },
    biweekly: { hour: 20, minute: 0 }
};

const DURATION = 90 * 60 * 1000;

// Get current date and time in IST
const getISTParts = (date = new Date()) => {
    const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Kolkata',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        weekday: 'short',
        hourCycle: 'h23'
    }).formatToParts(date);

    const result = {};
    parts.forEach(part => {
        result[part.type] = part.value;
    });

    return {
        year: Number(result.year),
        month: Number(result.month),
        day: Number(result.day),
        hour: Number(result.hour),
        minute: Number(result.minute),
        weekday: result.weekday
    };
};

// Convert IST date/time into a UTC Date object
const istToUTC = (year, month, day, hour, minute) => {
    return new Date(Date.UTC(
        year,
        month - 1,
        day,
        hour - 5,
        minute - 30
    ));
};

// Add calendar days without depending on server timezone
const addDays = (date, days) => {
    const result = new Date(Date.UTC(
        date.year,
        date.month - 1,
        date.day + days
    ));

    return {
        year: result.getUTCFullYear(),
        month: result.getUTCMonth() + 1,
        day: result.getUTCDate()
    };
};

const formatDate = ({ year, month, day }) => {
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
};

// Find the next scheduled contest start

const getNextContestStart = (type, now) => {
    const schedule = CONTEST_SCHEDULES[type];

    if (!schedule) {
        throw new Error(`Invalid contest type: ${type}`);
    }

    if (
        !now ||
        !(now.date instanceof Date) ||
        Number.isNaN(now.date.getTime())
    ) {
        throw new Error('Invalid current date supplied');
    }

    const today = {
        year: now.year,
        month: now.month,
        day: now.day
    };

    let contestDate;

    const todayStart = istToUTC(
        today.year,
        today.month,
        today.day,
        schedule.hour,
        schedule.minute
    );

    // Daily: Every day at 6 PM IST
    if (type === 'daily') {
        contestDate = now.date < todayStart
            ? today
            : addDays(today, 1);
    }

    // Weekly: Every Sunday at 9 AM IST
    else if (type === 'weekly') {
        const weekdayNumber = new Date(Date.UTC(
            today.year,
            today.month - 1,
            today.day
        )).getUTCDay();

        let daysUntilSunday = (7 - weekdayNumber) % 7;

        if (daysUntilSunday === 0 && now.date >= todayStart) {
            daysUntilSunday = 7;
        }

        contestDate = addDays(today, daysUntilSunday);
    }

    // Biweekly: Every 14 days starting 19 December 2026
    else if (type === 'biweekly') {
        const firstContest = {
            year: 2026,
            month: 12,
            day: 19
        };

        const firstStart = istToUTC(
            firstContest.year,
            firstContest.month,
            firstContest.day,
            schedule.hour,
            schedule.minute
        );

        if (now.date < firstStart) {
            contestDate = firstContest;
        } else {
            const currentDay = Date.UTC(
                today.year,
                today.month - 1,
                today.day
            );

            const firstDay = Date.UTC(
                firstContest.year,
                firstContest.month - 1,
                firstContest.day
            );

            const daysPassed = Math.floor(
                (currentDay - firstDay) / 86400000
            );

            const cycles = Math.floor(daysPassed / 14);

            contestDate = addDays(firstContest, cycles * 14);

            const candidateStart = istToUTC(
                contestDate.year,
                contestDate.month,
                contestDate.day,
                schedule.hour,
                schedule.minute
            );

            if (now.date >= candidateStart) {
                contestDate = addDays(contestDate, 14);
            }
        }
    }

    return istToUTC(
        contestDate.year,
        contestDate.month,
        contestDate.day,
        schedule.hour,
        schedule.minute
    );
};


// Randomly shuffle problems
const shuffle = (array) => {
    const result = [...array];

    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
};

// Select contest questions
const selectContestQuestions = async (contestType) => {
    const previousContest = await ContestHistory.findOne({
    contestType
}).sort({ startTime: -1 }).select('questionIds');

    const previousProblemIds = new Set(
    (previousContest?.questionIds || []).map(
        id => id.toString()
    )
);

    const requirements = [
        { difficulty: 'easy', count: 2, points: 10 },
        { difficulty: 'medium', count: 1, points: 20 },
        { difficulty: 'hard', count: 1, points: 30 }
    ];

    const selectedQuestions = [];

    for (const requirement of requirements) {
        const problems = await Problem.find({
            difficulty: requirement.difficulty
        }).select('_id difficulty');

        if (problems.length < requirement.count) {
            throw new Error(
                `Not enough ${requirement.difficulty} problems to generate ${contestType} contest`
            );
        }

        const freshProblems = problems.filter(
            problem => !previousProblemIds.has(problem._id.toString())
        );

        // Prefer questions not used in the immediately previous contest.
        // Reuse previous questions only if fresh questions are insufficient.
        const preferred = shuffle(freshProblems);
        const fallback = shuffle(problems);

        const selected = [...preferred];

        for (const problem of fallback) {
            if (
                selected.length >= requirement.count
            ) break;

            if (!selected.some(
                item => item._id.toString() === problem._id.toString()
            )) {
                selected.push(problem);
            }
        }

        selectedQuestions.push(
            ...selected.slice(0, requirement.count).map(problem => ({
                problem: problem._id,
                difficulty: requirement.difficulty,
                points: requirement.points
            }))
        );
    }

    return shuffle(selectedQuestions);
};

// Generate the next upcoming contest of a given type

const generateContest = async (
    contestType,
    now = {
        ...getISTParts(),
        date: new Date()
    }
) => {
    // Validate contest type
    if (!['daily', 'weekly', 'biweekly'].includes(contestType)) {
        throw new Error(`Invalid contest type: ${contestType}`);
    }

    // Validate date input
    if (
        !now ||
        !(now.date instanceof Date) ||
        Number.isNaN(now.date.getTime())
    ) {
        throw new Error('Invalid date passed to generateContest');
    }

    // Validate IST date parts
    const actualParts = getISTParts(now.date);

    if (
        actualParts.year !== now.year ||
        actualParts.month !== now.month ||
        actualParts.day !== now.day
    ) {
        throw new Error('Date and IST date parts do not match');
    }

    const startTime = getNextContestStart(contestType, now);
    const endTime = new Date(startTime.getTime() + DURATION);

    const dateKey = getISTParts(startTime);
    const contestKey = `${contestType}-${formatDate(dateKey)}`;

    // Prevent duplicate contests
    const existingContest = await Contest.findOne({ contestKey });

    if (existingContest) {
        console.log(`${contestKey} already exists`);
        return existingContest;
    }

    const questions = await selectContestQuestions(contestType);

    if (questions.length !== 4) {
        throw new Error('Contest must contain exactly 4 questions');
    }

    try {
        const contest = await Contest.create({
            title: `${contestType.charAt(0).toUpperCase() + contestType.slice(1)} Contest`,
            contestType,
            contestKey,
            startTime,
            endTime,
            questions,
            status: 'upcoming',
            isAutoGenerated: true
        });

        console.log(`Generated contest: ${contestKey}`);

        return contest;

    } catch (error) {
        if (error.code === 11000) {
            return await Contest.findOne({ contestKey });
        }

        throw error;
    }
};


// Generate next contest for all three types

const generateContests = async () => {
    const now = {
        ...getISTParts(),
        date: new Date()
    };

    const types = ['daily', 'weekly', 'biweekly'];

    for (const type of types) {
        await generateContest(type, now);
    }
};


module.exports = {
    generateContests,
    generateContest
};
