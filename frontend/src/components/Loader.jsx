import React from 'react';
import '../styles/Loader.css';

const Loader = ({ fullPage = false }) => {
  if (fullPage) {
    return (
      <div className="loader-fullpage">
        <div className="loader-spinner"></div>
      </div>
    );
  }

  return (
    <div className="loader-container">
      <div className="loader-spinner"></div>
    </div>
  );
};

export default Loader;
