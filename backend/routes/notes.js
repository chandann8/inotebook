const express = require('express');
const mongoose = require('mongoose');
const Notes = require('../models/Notes');

const router = express.Router();

const getUserId = (req) => {
  return req.header('user-id') || (req.body && req.body.user) || req.query.user;
};

// ROUTE 1: Get All the Notes using GET "/api/notes/fetchallnotes"
router.get('/fetchallnotes', async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ error: 'Valid user ID is required (pass user-id header or ?user=...)' });
    }

    const notes = await Notes.find({ user: userId }).sort({ date: -1 });
    return res.json(notes);
  } catch (err) {
    console.error('Fetch notes error:', err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

// ROUTE 2: Add a new Note using POST "/api/notes/addnote"
router.post('/addnote', async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ error: 'Valid user ID is required (pass user-id header or body.user)' });
    }

    const { title, description, tag } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'Title is required' });
    }
    if (!description || !description.trim()) {
      return res.status(400).json({ error: 'Description is required' });
    }

    const note = new Notes({
      title: title.trim(),
      description: description.trim(),
      tag: tag && tag.trim() ? tag.trim() : 'General',
      user: userId,
    });

    const savedNote = await note.save();
    return res.status(201).json(savedNote);
  } catch (err) {
    console.error('Add note error:', err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

// ROUTE 3: Update an existing Note using PUT "/api/notes/updatenote/:id"
router.put('/updatenote/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid note ID' });
    }

    const note = await Notes.findById(id);
    if (!note) {
      return res.status(404).json({ error: 'Note not found' });
    }

    const userId = getUserId(req);
    if (userId && note.user.toString() !== userId) {
      return res.status(401).json({ error: 'Not allowed' });
    }

    const updatedFields = {};
    if (typeof req.body.title === 'string') {
      if (!req.body.title.trim()) {
        return res.status(400).json({ error: 'Title cannot be empty' });
      }
      updatedFields.title = req.body.title.trim();
    }
    if (typeof req.body.description === 'string') {
      if (!req.body.description.trim()) {
        return res.status(400).json({ error: 'Description cannot be empty' });
      }
      updatedFields.description = req.body.description.trim();
    }
    if (typeof req.body.tag === 'string') {
      updatedFields.tag = req.body.tag.trim() || 'General';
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
});

// ROUTE 4: Delete an existing Note using DELETE "/api/notes/deletenote/:id"
router.delete('/deletenote/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid note ID' });
    }

    const note = await Notes.findById(id);
    if (!note) {
      return res.status(404).json({ error: 'Note not found' });
    }

    const userId = getUserId(req);
    if (userId && note.user.toString() !== userId) {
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