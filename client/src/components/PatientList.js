import React from 'react';

const PatientList = ({ patients, onWait, onAccept }) => {
  if (patients.length === 0) {
    return (
      <div className="patient-list-container">
        <div className="section-header">
          <h2>Waiting Patients</h2>
        </div>
        <div className="empty-state">
          <p>No patients in the queue</p>
        </div>
      </div>
    );
  }

  return (
    <div className="patient-list-container">
      <div className="section-header">
        <h2>Waiting Patients</h2>
        <span>Total: {patients.length}</span>
      </div>
      <ul className="patient-list">
        {patients.map((patient, index) => (
          <li key={patient._id} className="patient-item">
            <div className="patient-info">
              <h4>
                {index + 1}. {patient.name}
              </h4>
              <p>
                {patient.gender}, {patient.age} years
              </p>
              <p>Complaint: {patient.complaint}</p>
            </div>
            <div className="patient-actions">
              <button
                className="btn btn-warning"
                onClick={() => onWait(patient._id, 'down')}
                disabled={index === patients.length - 1}
                title="Move down in queue"
              >
                ↓
              </button>
              <button
                className="btn btn-success"
                onClick={() => onAccept(patient._id)}
                title="Accept patient"
              >
                Accept
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default PatientList;