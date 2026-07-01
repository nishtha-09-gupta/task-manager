import React from 'react';
import Navbar from '../components/Navbar';
import ToastContainer from '../components/ToastContainer';

const MainLayout = ({ children }) => {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="main-content">
        {children}
      </main>
      <ToastContainer />
    </div>
  );
};

export default MainLayout;
