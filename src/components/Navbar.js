import React, { useContext, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import NoteContext from '../context/notes/NoteContext';
import AlertContext from '../context/alert/AlertContext';

const ROUTE_TITLES = {
  '/': 'Home',
  '/about': 'About',
  '/login': 'Login',
  '/signup': 'Sign Up',
};

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dialogRef = useRef(null);
  const searchInputRef = useRef(null);
  const {
    filteredNotes,
    searchQuery,
    setSearchQuery,
    setNoteToEdit,
  } = useContext(NoteContext);
  const { showAlert } = useContext(AlertContext);
  const isLoggedIn = Boolean(localStorage.getItem('token'));
  const trimmedQuery = searchQuery.trim();

  useEffect(() => {
    const label = ROUTE_TITLES[location.pathname] || 'Home';
    document.title = `iNotebook - ${label}`;
  }, [location.pathname]);

  const handleNavClick = (label) => {
    document.title = `iNotebook - ${label}`;
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setSearchQuery('');
    setNoteToEdit(null);
    showAlert('Logged out successfully.', 'info');
    navigate('/login');
  };

  const handleOpenDialog = () => {
    if (dialogRef.current) {
      if (typeof dialogRef.current.showModal === 'function') {
        dialogRef.current.showModal();
      } else {
        dialogRef.current.setAttribute('open', '');
      }
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 0);
    }
  };

  const handleCloseDialog = () => {
    if (dialogRef.current) {
      if (typeof dialogRef.current.close === 'function') {
        dialogRef.current.close();
      } else {
        dialogRef.current.removeAttribute('open');
      }
    }
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  const handleSelectNoteToEdit = (note) => {
    setNoteToEdit(note);
    setSearchQuery('');
    handleCloseDialog();
    if (location.pathname !== '/') {
      navigate('/');
    }
  };

  return (
    <>
      <nav className="navbar navbar-expand bg-body-tertiary" data-bs-theme="dark">
        <div className="container-fluid d-flex flex-row align-items-center justify-content-between">
          <Link
            className="navbar-brand me-3"
            to="/"
            onClick={() => handleNavClick('Home')}
          >
            iNotebook
          </Link>

          <ul className="navbar-nav d-flex flex-row justify-content-start align-items-center gap-4 me-auto mb-0">
            <li className="nav-item">
              <Link
                className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
                aria-current={location.pathname === '/' ? 'page' : undefined}
                to="/"
                onClick={() => handleNavClick('Home')}
              >
                Home
              </Link>
            </li>
            <li className="nav-item">
              <Link
                className={`nav-link ${location.pathname === '/about' ? 'active' : ''}`}
                aria-current={location.pathname === '/about' ? 'page' : undefined}
                to="/about"
                onClick={() => handleNavClick('About')}
              >
                About
              </Link>
            </li>
          </ul>

          <div className="d-flex flex-row align-items-center gap-2">
            {isLoggedIn && (
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm d-flex align-items-center justify-content-start gap-2 text-light border-secondary px-3"
                style={{ width: '240px' }}
                data-bs-toggle="dialog"
                data-bs-target="#bdSearchDialog"
                aria-haspopup="dialog"
                aria-label="Search notes…"
                onClick={handleOpenDialog}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  fill="currentColor"
                  viewBox="0 0 16 16"
                  aria-hidden="true"
                >
                  <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
                </svg>
                <span>Search notes…</span>
              </button>
            )}

            {!isLoggedIn ? (
              <>
                <Link
                  className="btn btn-outline-light btn-sm"
                  to="/login"
                  onClick={() => handleNavClick('Login')}
                >
                  Login
                </Link>
                <Link
                  className="btn btn-primary btn-sm"
                  to="/signup"
                  onClick={() => handleNavClick('Sign Up')}
                >
                  Sign Up
                </Link>
              </>
            ) : (
              <button
                type="button"
                className="btn btn-outline-danger btn-sm"
                onClick={handleLogout}
              >
                Logout
              </button>
            )}
          </div>
        </div>
      </nav>

      <dialog
        ref={dialogRef}
        id="bdSearchDialog"
        className="border-0 rounded-3 p-0 shadow-lg"
        style={{ maxWidth: '520px', width: '92%' }}
      >
        <div className="p-3 bg-dark text-light rounded-3">
          <div className="d-flex align-items-center justify-content-between mb-2">
            <span className="fw-semibold">Search Notes</span>
            <button
              type="button"
              className="btn-close btn-close-white"
              data-bs-dismiss="dialog"
              aria-label="Close"
              onClick={handleCloseDialog}
            ></button>
          </div>

          <input
            ref={searchInputRef}
            type="search"
            className={trimmedQuery ? 'form-control mb-3' : 'form-control'}
            placeholder="Type title, description, or tag..."
            value={searchQuery}
            onChange={handleSearchChange}
            autoFocus
          />

          {trimmedQuery !== '' && (
            <div
              className="list-group list-group-flush"
              style={{ maxHeight: '300px', overflowY: 'auto' }}
            >
              {filteredNotes.length === 0 ? (
                <div className="text-secondary small py-2">
                  No notes match &ldquo;{trimmedQuery}&rdquo;.
                </div>
              ) : (
                filteredNotes.map((note) => (
                  <button
                    key={note._id}
                    type="button"
                    className="list-group-item list-group-item-action bg-dark text-light border-secondary d-flex flex-column align-items-start py-2"
                    onClick={() => handleSelectNoteToEdit(note)}
                  >
                    <div className="w-100 d-flex justify-content-between align-items-center gap-2">
                      <span className="fw-semibold">{note.title}</span>
                      <span className="badge text-bg-secondary">
                        {note.tag || 'General'}
                      </span>
                    </div>
                    <small className="text-secondary text-truncate w-100 text-start mt-1">
                      {note.description}
                    </small>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </dialog>
    </>
  );
};

export default Navbar;