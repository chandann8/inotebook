import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AlertContext from '../context/alert/AlertContext';
import NoteContext from '../context/notes/NoteContext';
import { DRAFT_KEY } from './AddNote';

const Login = () => {
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { showAlert } = useContext(AlertContext);
  const { addNote } = useContext(NoteContext);
  const navigate = useNavigate();

  const onChange = (e) => {
    setCredentials({ ...credentials, [e.target.name]: e.target.value });
  };

  const submitPendingDraft = async () => {
    try {
      const rawDraft = sessionStorage.getItem(DRAFT_KEY);
      if (!rawDraft) return false;

      const draft = JSON.parse(rawDraft);
      if (
        draft?.title?.trim().length >= 3 &&
        draft?.description?.trim().length >= 5
      ) {
        const saved = await addNote(
          draft.title.trim(),
          draft.description.trim(),
          draft.tag?.trim() || 'General'
        );
        if (saved && !saved.error) {
          sessionStorage.removeItem(DRAFT_KEY);
          return true;
        }
      }
    } catch {
      // Leave draft intact if parsing or saving fails
    }
    return false;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: credentials.email,
          password: credentials.password,
        }),
      });

      const data = await response.json();
      const token = data.authtoken || data.authToken;

      if (response.ok && token) {
        localStorage.setItem('token', token);
        const draftSaved = await submitPendingDraft();
        showAlert(
          draftSaved
            ? 'Logged in and saved your pending note.'
            : 'Logged in successfully.',
          'success'
        );
        navigate('/');
      } else {
        showAlert(data.error || 'Invalid email or password.', 'danger');
      }
    } catch (err) {
      showAlert('Unable to connect to the server on port 5000.', 'danger');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="row justify-content-center my-5">
      <div className="col-md-6 col-lg-5">
        <div className="card shadow-sm border-0">
          <div className="card-body p-4">
            <h3 className="card-title mb-3">Login to iNotebook</h3>

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="email" className="form-label">Email address</label>
                <input
                  type="email"
                  className="form-control"
                  id="email"
                  name="email"
                  value={credentials.email}
                  onChange={onChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="password" className="form-label">Password</label>
                <input
                  type="password"
                  className="form-control"
                  id="password"
                  name="password"
                  value={credentials.password}
                  onChange={onChange}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary w-100"
                disabled={loading}
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>
            </form>

            <p className="text-center text-body-secondary small mt-3 mb-0">
              Don&apos;t have an account? <Link to="/signup">Sign Up</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;