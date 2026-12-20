const Note = require('../models/note');

// Create Note
const createNote = async (req, res) => {
    try {
        const { title, content, folder, tags } = req.body;

        const note = await Note.create({
            userId: req.result._id,
            title: title || 'Untitled Note',
            content: content || '',
            folder: folder || 'Personal',
            tags: tags || []
        });

        res.status(201).json({
            success: true,
            note
        });

    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};


// Get All Notes
const getNotes = async (req, res) => {
    try {
        const { folder, search, pinned, favourites, archived } = req.query;

        const filter = {
            userId: req.result._id,
            isArchived: archived === 'true'
        };

        if (folder) filter.folder = folder;
        if (pinned === 'true') filter.isPinned = true;
        if (favourites === 'true') filter.isFavourite = true;

        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: 'i' } },
                { content: { $regex: search, $options: 'i' } },
                { tags: { $regex: search, $options: 'i' } }
            ];
        }

        const notes = await Note.find(filter)
            .sort({ isPinned: -1, updatedAt: -1 });

        res.status(200).json({
            success: true,
            notes
        });

    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};


// Update Note
const updateNote = async (req, res) => {
    try {
        const { noteId } = req.params;

        const allowedFields = [
            'title',
            'content',
            'folder',
            'tags',
            'isPinned',
            'isFavourite',
            'isArchived'
        ];

        const updates = {};

        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        const note = await Note.findOneAndUpdate(
            {
                _id: noteId,
                userId: req.result._id
            },
            { $set: updates },
            { new: true, runValidators: true }
        );

        if (!note) {
            return res.status(404).json({
                success: false,
                message: 'Note not found'
            });
        }

        res.status(200).json({
            success: true,
            note
        });

    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};


// Delete Note
const deleteNote = async (req, res) => {
    try {
        const { noteId } = req.params;

        const note = await Note.findOneAndDelete({
            _id: noteId,
            userId: req.result._id
        });

        if (!note) {
            return res.status(404).json({
                success: false,
                message: 'Note not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Note deleted successfully'
        });

    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};


module.exports = {
    createNote,
    getNotes,
    updateNote,
    deleteNote
};