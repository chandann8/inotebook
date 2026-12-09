import React, { useContext } from 'react';
import NoteContext from '../context/notes/NoteContext';

const NoteItem = ({ note, onEditClick }) => {
  const { deleteNote } = useContext(NoteContext);

  const handleKeyDown = (e, action) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      action();
    }
  };

  return (
    <div className="col-md-4">
      <div className="card h-100 shadow-sm">
        <div className="card-body d-flex flex-column">
          <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
            <h5 className="card-title mb-0">{note.title}</h5>
            <div className="d-flex align-items-center gap-2">
              <span className="badge text-bg-secondary">{note.tag || 'General'}</span>
              {onEditClick && (
                <i
                  role="button"
                  tabIndex={0}
                  aria-label={`Edit ${note.title}`}
                  title="Edit note"
                  className="fa-solid fa-pen-to-square text-primary"
                  style={{ cursor: 'pointer' }}
                  onClick={() => onEditClick(note)}
                  onKeyDown={(e) => handleKeyDown(e, () => onEditClick(note))}
                ></i>
              )}
              <i
                role="button"
                tabIndex={0}
                aria-label={`Delete ${note.title}`}
                title="Delete note"
                className="fa-solid fa-trash text-danger"
                style={{ cursor: 'pointer' }}
                onClick={() => deleteNote(note._id)}
                onKeyDown={(e) => handleKeyDown(e, () => deleteNote(note._id))}
              ></i>
            </div>
          </div>
          <p className="card-text flex-grow-1">{note.description}</p>
        </div>
      </div>
    </div>
  );
};

export default NoteItem;