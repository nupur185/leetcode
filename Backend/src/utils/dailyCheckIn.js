
const User = require("../models/user");

const getISTDayStart = (date = new Date()) => {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(date);

    const year = Number(parts.find(p => p.type === "year").value);
    const month = Number(parts.find(p => p.type === "month").value);
    const day = Number(parts.find(p => p.type === "day").value);

    // IST midnight converted to UTC
    return new Date(Date.UTC(year, month - 1, day) - (5.5 * 60 * 60 * 1000));
};

const dailyCheckIn = async (userId) => {
    const today = getISTDayStart();
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);

    const user = await User.findById(userId).select(
        "lastCheckInDate currentStreak coin longestStreak"
    );

    if (!user) {
        throw new Error("User not found");
    }

    const lastDate = user.lastCheckInDate
        ? new Date(user.lastCheckInDate)
        : null;

    // Already checked in today
    if (lastDate && lastDate.getTime() === today.getTime()) {
        return {
            checkedIn: false,
            dailyCoins: 0,
            bonusCoins: 0,
            totalCoins: 0,
            streak: user.currentStreak,
            coinBalance: user.coin
        };
    }

    // Continue streak only if previous check-in was yesterday
    const streak = lastDate && lastDate.getTime() === yesterday.getTime()
        ? user.currentStreak + 1
        : 1;

    const longestStreak = Math.max(
    user.longestStreak || 0,
    streak
);

    let bonusCoins = 0;

    if (streak % 15 === 0) bonusCoins += 2;
    if (streak % 30 === 0) bonusCoins += 3;
    if (streak % 365 === 0) bonusCoins += 10;

    const dailyCoins = 1;
    const totalCoins = dailyCoins + bonusCoins;

    // Atomic update: prevents multiple simultaneous logins
    // from awarding coins more than once.
    const updatedUser = await User.findOneAndUpdate(
        {
            _id: userId,
            lastCheckInDate: user.lastCheckInDate ?? null
        },
        {
            $set: {
                lastCheckInDate: today,
                currentStreak: streak,
                longestStreak
            },
            $inc: {
                coin: totalCoins
            }
        },
        { new: true }
    );

    // Another login updated the check-in first
    if (!updatedUser) {
        const latestUser = await User.findById(userId).select(
            "lastCheckInDate currentStreak coin longestStreak"
        );

        return {
            checkedIn: false,
            dailyCoins: 0,
            bonusCoins: 0,
            totalCoins: 0,
            streak: latestUser.currentStreak,
            coinBalance: latestUser.coin
        };
    }

    return {
        checkedIn: true,
        dailyCoins,
        bonusCoins,
        totalCoins,
        streak,
        coinBalance: updatedUser.coin
    };
};

module.exports = dailyCheckIn;
