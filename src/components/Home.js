import React from 'react';
import AddNote from './AddNote';
import Notes from './Notes';

const Home = () => {
  return (
    <div className="my-3">
      <AddNote />
      <hr className="my-4" />
      <Notes />
    </div>
  );
};

export default Home;