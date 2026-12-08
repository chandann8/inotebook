import React, { useContext, useMemo, useState } from 'react';
import NoteContext from './NoteContext';
import AlertContext from '../alert/AlertContext';

const NoteState = ({ children }) => {
  const host = 'http://localhost:5000';
  const [notes, setNotes] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [noteToEdit, setNoteToEdit] = useState(null);
  const { showAlert } = useContext(AlertContext);

  const getAuthHeaders = () => ({
    'Content-Type': 'application/json',
    'auth-token': localStorage.getItem('token') || '',
  });

  const getNotes = async () => {
    if (!localStorage.getItem('token')) {
      setNotes([]);
      return;
    }

    try {
      const response = await fetch(`${host}/api/notes/fetchallnotes`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      const data = await response.json();
      if (response.ok && Array.isArray(data)) {
        setNotes(data);
      } else {
        showAlert(data.error || 'Failed to fetch notes.', 'danger');
      }
    } catch (error) {
      showAlert('Server error while fetching notes.', 'danger');
    }
  };

  const addNote = async (title, description, tag) => {
    try {
      const response = await fetch(`${host}/api/notes/addnote`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ title, description, tag }),
      });
      const savedNote = await response.json();
      if (response.ok) {
        setNotes((prevNotes) => prevNotes.concat(savedNote));
        showAlert('Note added successfully.', 'success');
      } else {
        showAlert(savedNote.error || 'Could not add note.', 'danger');
      }
      return savedNote;
    } catch (error) {
      showAlert('Server error while adding note.', 'danger');
    }
  };

  const deleteNote = async (id) => {
    try {
      const response = await fetch(`${host}/api/notes/deletenote/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      if (response.ok) {
        setNotes((prevNotes) => prevNotes.filter((note) => note._id !== id));
        showAlert('Note deleted successfully.', 'success');
      } else {
        showAlert('Could not delete note.', 'danger');
      }
    } catch (error) {
      showAlert('Server error while deleting note.', 'danger');
    }
  };

  const editNote = async (id, title, description, tag) => {
    try {
      const response = await fetch(`${host}/api/notes/updatenote/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ title, description, tag }),
      });
      if (response.ok) {
        setNotes((prevNotes) =>
          prevNotes.map((note) =>
            note._id === id ? { ...note, title, description, tag } : note
          )
        );
        showAlert('Note updated successfully.', 'success');
      } else {
        showAlert('Could not update note.', 'danger');
      }
    } catch (error) {
      showAlert('Server error while updating note.', 'danger');
    }
  };

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter(
      (note) =>
        note.title?.toLowerCase().includes(q) ||
        note.description?.toLowerCase().includes(q) ||
        note.tag?.toLowerCase().includes(q)
    );
  }, [notes, searchQuery]);

  return (
    <NoteContext.Provider
      value={{
        notes,
        filteredNotes,
        searchQuery,
        setSearchQuery,
        noteToEdit,
        setNoteToEdit,
        getNotes,
        addNote,
        deleteNote,
        editNote,
      }}
    >
      {children}
    </NoteContext.Provider>
  );
};

export default NoteState;