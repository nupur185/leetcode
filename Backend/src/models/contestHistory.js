
const mongoose = require('mongoose');
const { Schema } = mongoose;

const leaderboardSchema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
        ref: 'user',
        required: true
    },
    username: {
        type: String,
        required: true
    },
    score: {
        type: Number,
        required: true,
        min: 0
    },
    finishTime: {
        type: Number,
        required: true,
        min: 0
    },
    rank: {
        type: Number,
        required: true,
        min: 1
    },
    submissionType: {
        type: String,
        enum: ['manual', 'auto'],
        required: true
    }
}, { _id: false });

const contestHistorySchema = new Schema({
    contestKey: {
        type: String,
        required: true,
        unique: true
    },
    title: {
        type: String,
        required: true
    },
    contestType: {
        type: String,
        enum: ['daily', 'weekly', 'biweekly'],
        required: true
    },
    questionIds: [{
    type: Schema.Types.ObjectId,
    ref: 'problem'
}],
    startTime: {
        type: Date,
        required: true
    },
    endTime: {
        type: Date,
        required: true
    },
    leaderboard: {
        type: [leaderboardSchema],
        default: []
    }
}, {
    timestamps: true
});

// Find all contest histories in which a user participated
contestHistorySchema.index({ 'leaderboard.user': 1 });

const ContestHistory = mongoose.model(
    'contestHistory',
    contestHistorySchema
);

module.exports = ContestHistory;
