import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Alert from './components/Alert';
import Home from './components/Home';
import About from './components/About';
import Login from './components/Login';
import SignUp from './components/SignUp';
import AlertState from './context/alert/AlertState';
import NoteState from './context/notes/NoteState';

function App() {
  return (
    <AlertState>
      <NoteState>
        <Router>
          <header className="sticky-top" style={{ zIndex: 1030 }}>
            <Navbar />
            <Alert />
          </header>
          <div className="container my-3">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<SignUp />} />
            </Routes>
          </div>
        </Router>
      </NoteState>
    </AlertState>
  );
}

export default App;