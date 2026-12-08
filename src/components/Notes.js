import React, { useContext, useEffect, useRef, useState } from 'react';
import NoteContext from '../context/notes/NoteContext';
import NoteItem from './NoteItem';

const Notes = () => {
  const {
    filteredNotes,
    getNotes,
    editNote,
    noteToEdit,
    setNoteToEdit,
  } = useContext(NoteContext);
  const editDialogRef = useRef(null);
  const [currentNote, setCurrentNote] = useState({
    id: '',
    title: '',
    description: '',
    tag: '',
  });

  useEffect(() => {
    getNotes();
    // eslint-disable-next-line
  }, []);

  const openEditModal = (note) => {
    setCurrentNote({
      id: note._id,
      title: note.title,
      description: note.description,
      tag: note.tag || '',
    });
    editDialogRef.current?.showModal();
  };

  useEffect(() => {
    if (noteToEdit) {
      openEditModal(noteToEdit);
      setNoteToEdit(null);
    }
    // eslint-disable-next-line
  }, [noteToEdit]);

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    await editNote(
      currentNote.id,
      currentNote.title,
      currentNote.description,
      currentNote.tag
    );
    editDialogRef.current?.close();
  };

  return (
    <>
      <div className="row my-3 g-3">
        <h2>Your Notes</h2>
        {filteredNotes.length === 0 ? (
          <p className="text-body-secondary">No notes to display.</p>
        ) : (
          filteredNotes.map((note) => (
            <NoteItem key={note._id} note={note} onEditClick={openEditModal} />
          ))
        )}
      </div>

      <dialog
        ref={editDialogRef}
        className="border-0 rounded-3 p-0 shadow-lg"
        style={{ maxWidth: '480px', width: '90%' }}
      >
        <form onSubmit={handleUpdateSubmit} className="p-3">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="mb-0">Edit Note</h5>
            <button
              type="button"
              className="btn-close"
              aria-label="Close"
              onClick={() => editDialogRef.current?.close()}
            ></button>
          </div>
          <div className="mb-3">
            <label htmlFor="etitle" className="form-label">Title</label>
            <input
              type="text"
              className="form-control"
              id="etitle"
              value={currentNote.title}
              onChange={(e) => setCurrentNote({ ...currentNote, title: e.target.value })}
              minLength={3}
              required
            />
          </div>
          <div className="mb-3">
            <label htmlFor="edescription" className="form-label">Description</label>
            <textarea
              className="form-control"
              id="edescription"
              rows="3"
              value={currentNote.description}
              onChange={(e) =>
                setCurrentNote({ ...currentNote, description: e.target.value })
              }
              minLength={5}
              required
            ></textarea>
          </div>
          <div className="mb-3">
            <label htmlFor="etag" className="form-label">Tag</label>
            <input
              type="text"
              className="form-control"
              id="etag"
              value={currentNote.tag}
              onChange={(e) => setCurrentNote({ ...currentNote, tag: e.target.value })}
            />
          </div>
          <div className="d-flex justify-content-end gap-2">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => editDialogRef.current?.close()}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={currentNote.title.length < 3 || currentNote.description.length < 5}
            >
              Update Note
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
};

export default Notes;