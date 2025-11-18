import React from 'react';

export default function Results({ edd, ga }) {
  if (!edd || !ga) return null;

  const formatDate = (date) => {
    const month = String(date.month).padStart(2, '0');
    const day = String(date.day).padStart(2, '0');
    return `${date.year}-${month}-${day}`;
  };

  const getTrimesterIcon = (number) => {
    if (number === 1) return '🌱';
    if (number === 2) return '🌿';
    return '🌳';
  };

  const getTermIcon = (status) => {
    // Preterm categories (Ethiopian MOH guidelines)
    if (status === 'Extreme Preterm') return '⚠️';
    if (status === 'Very Early Preterm') return '⏳';
    if (status === 'Early Preterm') return '⏱️';
    if (status === 'Late Preterm') return '⏰';
    // Term categories
    if (status === 'Early Term') return '✅';
    if (status === 'Full Term') return '🎉';
    if (status === 'Late Term') return '📅';
    // Postterm
    if (status === 'Postterm') return '📆';
    // Fallback
    return '📋';
  };

  return (
    <div className="results">
      <div className="result-card edd-card">
        <h3>Estimated Due Date (EDD)</h3>
        <div className="result-value">{formatDate(edd)}</div>
        <p className="result-label">Ethiopian Calendar</p>
      </div>
      <div className="result-card ga-card">
        <h3>Gestational Age (GA)</h3>
        <div className="result-value">
          {ga.weeks} {ga.weeks === 1 ? 'week' : 'weeks'}
          {ga.days > 0 && ` and ${ga.days} ${ga.days === 1 ? 'day' : 'days'}`}
        </div>
        <p className="result-label">Current Gestational Age</p>
      </div>
      {ga.trimester && (
        <div className={`result-card trimester-card trimester-${ga.trimester.number}`}>
          <h3>Trimester Classification</h3>
          <div className="classification-value">
            <span className="classification-icon">{getTrimesterIcon(ga.trimester.number)}</span>
            <span className="classification-text">{ga.trimester.name}</span>
          </div>
          <p className="result-label">{ga.trimester.weeks}</p>
        </div>
      )}
      {ga.termClassification && (
        <div className={`result-card term-card term-${ga.termClassification.color}`}>
          <h3>Term Classification</h3>
          <div className="classification-value">
            <span className="classification-icon">{getTermIcon(ga.termClassification.status)}</span>
            <span className="classification-text">{ga.termClassification.status}</span>
          </div>
          <p className="result-label">{ga.termClassification.description}</p>
        </div>
      )}
      {ga.method === 'ultrasound' && ga.previousVisitDate && (
        <div className="result-card ultrasound-info-card">
          <h3>Previous Visit Information</h3>
          <div className="ultrasound-details">
            <div className="detail-item">
              <span className="detail-label">Previous Visit Date:</span>
              <span className="detail-value">
                {ga.previousVisitDate.year}-{String(ga.previousVisitDate.month).padStart(2, '0')}-{String(ga.previousVisitDate.day).padStart(2, '0')}
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-label">GA at Previous Visit:</span>
              <span className="detail-value">
                {ga.previousGA.weeks} {ga.previousGA.weeks === 1 ? 'week' : 'weeks'}
                {ga.previousGA.days > 0 && ` ${ga.previousGA.days} ${ga.previousGA.days === 1 ? 'day' : 'days'}`}
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Current Date:</span>
              <span className="detail-value">
                {ga.currentDate.year}-{String(ga.currentDate.month).padStart(2, '0')}-{String(ga.currentDate.day).padStart(2, '0')}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

