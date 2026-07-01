import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import StatsCard from './components/StatsCard';
import PatientList from './components/PatientList';
import CurrentPatient from './components/CurrentPatient';
import Login from './components/Login';
import {
  getQueue,
  movePatientInQueue,
  acceptPatient,
  completePatientVisit,
  getDailyStats,
  updateDoctorProfile,
  getCurrentDoctor
} from './services/api';
import './styles/App.css';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [doctor, setDoctor] = useState({});
  const [dndMode, setDndMode] = useState(false);
  const [patients, setPatients] = useState([]);
  const [currentPatient, setCurrentPatient] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    seen: 0,
    waiting: 0,
    collection: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedDoctor = localStorage.getItem('doctor');
    
    if (token && savedDoctor) {
      setIsLoggedIn(true);
      setDoctor(JSON.parse(savedDoctor));
      loadData();
    } else {
      setLoading(false);
    }
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load current doctor data
      const doctorResponse = await getCurrentDoctor();
      setDoctor(doctorResponse.data.doctor);
      setDndMode(doctorResponse.data.doctor.dndMode || false);
      localStorage.setItem('doctor', JSON.stringify(doctorResponse.data.doctor));
      
      // Load queue data
      const queueResponse = await getQueue();
      setPatients(queueResponse.data.patients);
      
      // Load stats
      const statsResponse = await getDailyStats();
      setStats(statsResponse.data.stats);
      
      // Check if there's a current patient
      const current = queueResponse.data.patients.find(p => p.status === 'in-progress');
      if (current) {
        setCurrentPatient(current);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      if (error.response?.status === 401) {
        handleLogout();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (doctorData) => {
    setIsLoggedIn(true);
    setDoctor(doctorData);
    setDndMode(doctorData.dndMode || false);
    loadData();
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('doctor');
    setIsLoggedIn(false);
    setDoctor({});
    setPatients([]);
    setCurrentPatient(null);
    setDndMode(false);
  };

  const toggleDnd = async () => {
    try {
      const newDndMode = !dndMode;
      setDndMode(newDndMode);
      
      await updateDoctorProfile({ dndMode: newDndMode });
      
      // Update local doctor data
      const updatedDoctor = { ...doctor, dndMode: newDndMode };
      setDoctor(updatedDoctor);
      localStorage.setItem('doctor', JSON.stringify(updatedDoctor));
    } catch (error) {
      console.error('Error updating DND mode:', error);
      setDndMode(dndMode); // Revert on error
    }
  };

  const handleWait = async (patientId, direction) => {
    try {
      await movePatientInQueue(patientId, direction);
      loadData(); // Reload data to reflect changes
    } catch (error) {
      console.error('Error moving patient:', error);
    }
  };

  const handleAccept = async (patientId) => {
    try {
      await acceptPatient(patientId);
      loadData(); // Reload data to reflect changes
    } catch (error) {
      console.error('Error accepting patient:', error);
    }
  };

  const handleComplete = async (patientId, visitData) => {
    try {
      await completePatientVisit(patientId, visitData);
      setCurrentPatient(null);
      loadData(); // Reload data to reflect changes
    } catch (error) {
      console.error('Error completing visit:', error);
    }
  };

  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} />;
  }

  if (loading) {
    return (
      <div className="app">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  return (
    <div className="app">
      <Header 
        doctor={doctor} 
        dndMode={dndMode} 
        toggleDnd={toggleDnd} 
        onLogout={handleLogout} 
      />
      
      <div className="dashboard">
        <div className="stats-section">
          <StatsCard title="Total Patients" value={stats.total} />
          <StatsCard title="Seen Today" value={stats.completed} type="positive" />
          <StatsCard title="Waiting" value={stats.waiting} type="negative" />
          <StatsCard title="Today's Collection" value={`$${stats.collection}`} />
        </div>
        
        <div className="main-content">
          <PatientList 
            patients={patients.filter(p => p.status === 'waiting')} 
            onWait={handleWait}
            onAccept={handleAccept}
          />
          
          <CurrentPatient 
            patient={currentPatient}
            onComplete={handleComplete}
          />
        </div>
      </div>
    </div>
  );
}

export default App;