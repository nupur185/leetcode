
const mongoose = require('mongoose');
const { Schema } = mongoose;

const questionResultSchema = new Schema({
    problem: {
        type: Schema.Types.ObjectId,
        ref: 'problem',
        required: true
    },
    language: {
        type: String,
        default: null
    },
    submittedCode: {
        type: String,
        default: ''
    },
    status: {
        type: String,
        enum: [
            'accepted',
            'wrong-answer',
            'runtime-error',
            'compilation-error',
            'time-limit-exceeded',
            'not-submitted'
        ],
        default: 'not-submitted'
    },
    pointsAwarded: {
        type: Number,
        default: 0
    }
}, { _id: false });

const contestAttemptSchema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
        ref: 'user',
        required: true
    },
    contest: {
        type: Schema.Types.ObjectId,
        ref: 'contest',
        required: true
    },
    questionResults: {
        type: [questionResultSchema],
        required: true
    },
    score: {
        type: Number,
        default: 0,
        min: 0
    },
    finishTime: {
        type: Number,
        required: true
    },
    submissionType: {
        type: String,
        enum: ['manual', 'auto'],
        required: true
    },
    submittedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// One completed attempt per user per contest
contestAttemptSchema.index(
    { user: 1, contest: 1 },
    { unique: true }
);

const ContestAttempt = mongoose.model(
    'contestAttempt',
    contestAttemptSchema
);

module.exports = ContestAttempt;
