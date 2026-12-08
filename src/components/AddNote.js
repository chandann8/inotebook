import React, { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import NoteContext from '../context/notes/NoteContext';
import AlertContext from '../context/alert/AlertContext';

export const DRAFT_KEY = 'inotebook_pending_note';

const AddNote = () => {
  const { addNote } = useContext(NoteContext);
  const { showAlert } = useContext(AlertContext);

  const [note, setNote] = useState(() => {
    try {
      const saved = sessionStorage.getItem(DRAFT_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // Ignore storage read errors
    }
    return { title: '', description: '', tag: 'General' };
  });

  const [authPromptVisible, setAuthPromptVisible] = useState(false);

  const onChange = (e) => {
    const updated = { ...note, [e.target.name]: e.target.value };
    setNote(updated);
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(updated));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');

    if (!token) {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(note));
      setAuthPromptVisible(true);
      showAlert(
        'Please login to save your note—or sign up if you do not have an account.',
        'warning'
      );
      return;
    }

    const savedNote = await addNote(note.title, note.description, note.tag || 'General');
    if (savedNote && !savedNote.error) {
      sessionStorage.removeItem(DRAFT_KEY);
      setAuthPromptVisible(false);
      setNote({ title: '', description: '', tag: 'General' });
    }
  };

  return (
    <div className="my-3">
      <h2>Add a Note</h2>

      {authPromptVisible && (
        <div
          className="alert alert-warning d-flex flex-wrap align-items-center justify-content-between gap-2"
          role="alert"
        >
          <div>
            <strong>Login required:</strong> Please login to save your note details, or
            sign up if you don&apos;t have an account yet. Your draft will be saved
            automatically once you sign in.
          </div>
          <div className="d-flex gap-2">
            <Link to="/login" className="btn btn-sm btn-dark">
              Login
            </Link>
            <Link to="/signup" className="btn btn-sm btn-outline-dark">
              Sign Up
            </Link>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label htmlFor="title" className="form-label">Title</label>
          <input
            type="text"
            className="form-control"
            id="title"
            name="title"
            value={note.title}
            onChange={onChange}
            minLength={3}
            required
          />
        </div>
        <div className="mb-3">
          <label htmlFor="description" className="form-label">Description</label>
          <textarea
            className="form-control"
            id="description"
            name="description"
            rows="3"
            value={note.description}
            onChange={onChange}
            minLength={5}
            required
          ></textarea>
        </div>
        <div className="mb-3">
          <label htmlFor="tag" className="form-label">Tag</label>
          <input
            type="text"
            className="form-control"
            id="tag"
            name="tag"
            value={note.tag}
            onChange={onChange}
          />
        </div>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={note.title.length < 3 || note.description.length < 5}
        >
          Add Note
        </button>
      </form>
    </div>
  );
};

export default AddNote;