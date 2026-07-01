import React from 'react';

const StatsCard = ({ title, value, type = 'neutral' }) => {
  const getClass = () => {
    switch (type) {
      case 'positive':
        return 'positive';
      case 'negative':
        return 'negative';
      default:
        return '';
    }
  };

  return (
    <div className="stat-card">
      <h3>{title}</h3>
      <div className={`stat-value ${getClass()}`}>{value}</div>
    </div>
  );
};

export default StatsCard;