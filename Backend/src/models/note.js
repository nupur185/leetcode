const mongoose = require('mongoose');
const { Schema } = mongoose;

const noteSchema = new Schema({
    userId: {
        type: Schema.Types.ObjectId,
        ref: 'user',
        required: true
    },
    title: {
        type: String,
        required: true,
        trim: true,
        default: 'Untitled Note'
    },
    content: {
        type: String,
        default: ''
    },
    folder: {
        type: String,
        default: 'Personal'
    },
    tags: [{
        type: String,
        trim: true
    }],
    isPinned: {
        type: Boolean,
        default: false
    },
    isFavourite: {
        type: Boolean,
        default: false
    },
    isArchived: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

noteSchema.index({ userId: 1, updatedAt: -1 });

module.exports = mongoose.model('note', noteSchema);