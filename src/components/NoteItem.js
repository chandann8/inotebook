import React, { useContext } from 'react';
import NoteContext from '../context/notes/NoteContext';

const NoteItem = ({ note, onEditClick }) => {
  const { deleteNote } = useContext(NoteContext);

  return (
    <div className="col-md-4">
      <div className="card h-100 shadow-sm">
        <div className="card-body d-flex flex-column">
          <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
            <h5 className="card-title mb-0">{note.title}</h5>
            <span className="badge text-bg-secondary">{note.tag || 'General'}</span>
          </div>
          <p className="card-text flex-grow-1">{note.description}</p>
          <div className="d-flex gap-2 mt-2">
            {onEditClick && (
              <button
                type="button"
                className="btn btn-sm btn-outline-primary"
                onClick={() => onEditClick(note)}
              >
                Edit
              </button>
            )}
            <button
              type="button"
              className="btn btn-sm btn-outline-danger"
              onClick={() => deleteNote(note._id)}
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NoteItem;