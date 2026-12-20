const express = require('express');
const noteRouter = express.Router();

const userMiddleware = require('../middleware/userMiddleware');

const {
    createNote,
    getNotes,
    updateNote,
    deleteNote
} = require('../controllers/noteController');

// Create Note
noteRouter.post('/', userMiddleware, createNote);

// Get All Notes
noteRouter.get('/', userMiddleware, getNotes);

// Update Note
noteRouter.put('/:noteId', userMiddleware, updateNote);

// Delete Note
noteRouter.delete('/:noteId', userMiddleware, deleteNote);

module.exports = noteRouter;