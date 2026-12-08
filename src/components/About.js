import React from 'react';

const About = () => {
  return (
    <div className="my-4">
      <div className="card shadow-sm border-0">
        <div className="card-body p-4">
          <h2 className="card-title mb-3">About iNotebook</h2>
          <p className="card-text text-body-secondary">
            <strong>iNotebook</strong> is a full-stack cloud notes application built with the MERN stack
            (MongoDB, Express, React, and Node.js). Create, organize, search, update, and delete your personal
            notes securely from anywhere.
          </p>
          <hr />
          <div className="row g-3 mt-1">
            <div className="col-md-4">
              <div className="p-3 bg-body-tertiary rounded-3 h-100">
                <h6 className="fw-semibold mb-1">Cloud Storage</h6>
                <p className="small text-body-secondary mb-0">
                  Notes are persisted in MongoDB and fetched dynamically through REST APIs.
                </p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="p-3 bg-body-tertiary rounded-3 h-100">
                <h6 className="fw-semibold mb-1">JWT Security</h6>
                <p className="small text-body-secondary mb-0">
                  Protected endpoints verify your authentication token so only you can access your notes.
                </p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="p-3 bg-body-tertiary rounded-3 h-100">
                <h6 className="fw-semibold mb-1">Instant Search</h6>
                <p className="small text-body-secondary mb-0">
                  Filter notes by title, description, or tag in real time using React Context API.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;