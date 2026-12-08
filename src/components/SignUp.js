import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AlertContext from '../context/alert/AlertContext';
import NoteContext from '../context/notes/NoteContext';
import { DRAFT_KEY } from './AddNote';

const SignUp = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    cpassword: '',
  });
  const [loading, setLoading] = useState(false);
  const { showAlert } = useContext(AlertContext);
  const { addNote } = useContext(NoteContext);
  const navigate = useNavigate();

  const onChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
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

    if (formData.password !== formData.cpassword) {
      showAlert('Passwords do not match.', 'warning');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/auth/createuser', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await response.json();
      const token = data.authtoken || data.authToken;

      if (response.ok && token) {
        localStorage.setItem('token', token);
        const draftSaved = await submitPendingDraft();
        showAlert(
          draftSaved
            ? 'Account created and your pending note was saved.'
            : 'Account created successfully.',
          'success'
        );
        navigate('/');
      } else {
        const validationMsg = Array.isArray(data.errors)
          ? data.errors.map((err) => err.msg).join(', ')
          : null;
        showAlert(data.error || validationMsg || 'Unable to create account.', 'danger');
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
            <h3 className="card-title mb-3">Create an Account</h3>

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="name" className="form-label">Name</label>
                <input
                  type="text"
                  className="form-control"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={onChange}
                  minLength={3}
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="email" className="form-label">Email address</label>
                <input
                  type="email"
                  className="form-control"
                  id="email"
                  name="email"
                  value={formData.email}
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
                  value={formData.password}
                  onChange={onChange}
                  minLength={5}
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="cpassword" className="form-label">Confirm Password</label>
                <input
                  type="password"
                  className="form-control"
                  id="cpassword"
                  name="cpassword"
                  value={formData.cpassword}
                  onChange={onChange}
                  minLength={5}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary w-100"
                disabled={loading}
              >
                {loading ? 'Creating account...' : 'Sign Up'}
              </button>
            </form>

            <p className="text-center text-body-secondary small mt-3 mb-0">
              Already have an account? <Link to="/login">Login</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignUp;