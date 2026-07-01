import React from 'react';

const Header = ({ doctor, dndMode, toggleDnd, onLogout }) => {
  return (
    <div className="header">
      <div className="doctor-info">
        <div className="doctor-avatar">
          {doctor.name ? doctor.name.charAt(0).toUpperCase() : 'D'}
        </div>
        <div className="doctor-details">
          <h2>Dr. {doctor.name}</h2>
          <p>{doctor.specialization}</p>
        </div>
      </div>
      <div className="dnd-toggle">
        <span>DND Mode: </span>
        <label className="switch">
          <input type="checkbox" checked={dndMode} onChange={toggleDnd} />
          <span className="slider"></span>
        </label>
      </div>
      <button className="btn btn-secondary" onClick={onLogout}>
        Logout
      </button>
    </div>
  );
};

export default Header;