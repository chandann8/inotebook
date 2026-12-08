const express = require('express');
const mongoose = require('mongoose');
const { body, validationResult } = require('express-validator');
const Notes = require('../models/Notes');
const fetchuser = require('../middleware/fetchuser');

const router = express.Router();

// ROUTE 1: Get All the Notes using GET "/api/notes/fetchallnotes" (Login required)
router.get('/fetchallnotes', fetchuser, async (req, res) => {
  try {
    const notes = await Notes.find({ user: req.user.id }).sort({ date: -1 });
    return res.json(notes);
  } catch (err) {
    console.error('Fetch notes error:', err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

// ROUTE 2: Add a new Note using POST "/api/notes/addnote" (Login required)
router.post(
  '/addnote',
  fetchuser,
  [
    body('title', 'Title is required and must be at most 200 characters')
      .trim()
      .notEmpty()
      .isLength({ max: 200 }),
    body('description', 'Description is required').trim().notEmpty(),
    body('tag', 'Tag must be at most 50 characters').optional().trim().isLength({ max: 50 }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg, errors: errors.array() });
    }

    try {
      const { title, description, tag } = req.body;

      const note = new Notes({
        title,
        description,
        tag: tag ? tag : 'General',
        user: req.user.id,
      });

      const savedNote = await note.save();
      return res.status(201).json(savedNote);
    } catch (err) {
      console.error('Add note error:', err);
      return res.status(500).json({ error: 'Internal Server Error' });
    }
  }
);

// ROUTE 3: Update an existing Note using PUT "/api/notes/updatenote/:id" (Login required)
router.put(
  '/updatenote/:id',
  fetchuser,
  [
    body('title', 'Title cannot be empty and must be at most 200 characters')
      .optional()
      .trim()
      .notEmpty()
      .isLength({ max: 200 }),
    body('description', 'Description cannot be empty').optional().trim().notEmpty(),
    body('tag', 'Tag must be at most 50 characters').optional().trim().isLength({ max: 50 }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg, errors: errors.array() });
    }

    try {
      const { id } = req.params;
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: 'Invalid note ID' });
      }

      const note = await Notes.findById(id);
      if (!note) {
        return res.status(404).json({ error: 'Note not found' });
      }

      if (note.user.toString() !== req.user.id) {
        return res.status(401).json({ error: 'Not allowed' });
      }

      const updatedFields = {};
      if (typeof req.body.title === 'string') {
        updatedFields.title = req.body.title;
      }
      if (typeof req.body.description === 'string') {
        updatedFields.description = req.body.description;
      }
      if (typeof req.body.tag === 'string') {
        updatedFields.tag = req.body.tag || 'General';
      }

      const updatedNote = await Notes.findByIdAndUpdate(
        id,
        { $set: updatedFields },
        { new: true, runValidators: true }
      );

      return res.json(updatedNote);
    } catch (err) {
      console.error('Update note error:', err);
      return res.status(500).json({ error: 'Internal Server Error' });
    }
  }
);

// ROUTE 4: Delete an existing Note using DELETE "/api/notes/deletenote/:id" (Login required)
router.delete('/deletenote/:id', fetchuser, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid note ID' });
    }

    const note = await Notes.findById(id);
    if (!note) {
      return res.status(404).json({ error: 'Note not found' });
    }

    if (note.user.toString() !== req.user.id) {
      return res.status(401).json({ error: 'Not allowed' });
    }

    const deletedNote = await Notes.findByIdAndDelete(id);
    return res.json({ success: 'Note has been deleted', note: deletedNote });
  } catch (err) {
    console.error('Delete note error:', err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = router;