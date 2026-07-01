import React, { useState } from 'react';

const CurrentPatient = ({ patient, onComplete }) => {
  const [fees, setFees] = useState(patient?.fees || '');
  const [diagnosis, setDiagnosis] = useState('');
  const [prescription, setPrescription] = useState('');

  if (!patient) {
    return (
      <div className="current-patient-container">
        <div className="section-header">
          <h2>Current Patient</h2>
        </div>
        <div className="empty-state">
          <p>No patient is currently being examined</p>
        </div>
      </div>
    );
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    onComplete(patient._id, { 
      fees: parseFloat(fees),
      diagnosis,
      prescription
    });
    setFees('');
    setDiagnosis('');
    setPrescription('');
  };

  return (
    <div className="current-patient-container">
      <div className="section-header">
        <h2>Current Patient</h2>
      </div>
      <div className="current-patient-card">
        <div className="patient-details">
          <h3>{patient.name}</h3>
          <p>
            {patient.gender}, {patient.age} years
          </p>
          <p>
            <strong>Current Complaint:</strong> {patient.complaint}
          </p>
        </div>

        {patient.visitHistory && patient.visitHistory.length > 0 && (
          <div className="visit-history">
            <h4>Visit History</h4>
            {patient.visitHistory.map((visit, index) => (
              <div key={index} className="visit-item">
                <div className="visit-date">
                  {new Date(visit.date).toLocaleDateString()}
                </div>
                <div className="visit-complaint">
                  Complaint: {visit.complaint}
                </div>
                {visit.diagnosis && (
                  <div className="visit-diagnosis">
                    Diagnosis: {visit.diagnosis}
                  </div>
                )}
                {visit.prescription && (
                  <div className="visit-prescription">
                    Prescription: {visit.prescription}
                  </div>
                )}
                <div className="visit-fees">
                  Fees: ${visit.fees || 'N/A'}
                </div>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit} className="fees-form">
          <div className="form-group">
            <label>Consultation Fees ($)</label>
            <input
              type="number"
              value={fees}
              onChange={(e) => setFees(e.target.value)}
              required
              min="0"
              step="0.01"
            />
          </div>
          <div className="form-group">
            <label>Diagnosis</label>
            <input
              type="text"
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
              placeholder="Enter diagnosis"
            />
          </div>
          <div className="form-group">
            <label>Prescription</label>
            <input
              type="text"
              value={prescription}
              onChange={(e) => setPrescription(e.target.value)}
              placeholder="Enter prescription"
            />
          </div>
          <button type="submit" className="btn btn-primary complete-btn">
            Complete Visit
          </button>
        </form>
      </div>
    </div>
  );
};

export default CurrentPatient;