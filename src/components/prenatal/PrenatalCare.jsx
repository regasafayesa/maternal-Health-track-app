import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { format, parseISO, differenceInWeeks, differenceInDays, addDays } from 'date-fns';
import '../../styles/PrenatalCare.css';

const PrenatalCare = ({ motherName, onNameChange, initialGa, initialEdd }) => {
  // State for tabs
  const [activeTab, setActiveTab] = useState('calculator');
  
  // State for calculator
  const [lmp, setLmp] = useState('');
  const [cycleLength, setCycleLength] = useState(28);
  const [edd, setEdd] = useState(initialEdd || '');
  const [ga, setGa] = useState(initialGa || { weeks: 0, days: 0 });
  
  // State for kick counter
  const [kickCount, setKickCount] = useState(0);
  const [kickHistory, setKickHistory] = useState([]);
  
  // State for contraction timer
  const [contractionStart, setContractionStart] = useState(null);
  const [contractions, setContractions] = useState([]);
  const [isRunning, setIsRunning] = useState(false);

  // Calculate EDD and GA when LMP changes
  useEffect(() => {
    if (lmp) {
      const calculateDates = () => {
        const lmpDate = new Date(lmp);
        const adjustedDays = cycleLength - 28;
        const eddDate = addDays(lmpDate, 280 + adjustedDays);
        setEdd(format(eddDate, 'yyyy-MM-dd'));
        
        const today = new Date();
        const diffInDays = differenceInDays(today, lmpDate);
        const weeks = Math.floor(diffInDays / 7);
        const days = diffInDays % 7;
        setGa({ weeks, days });
      };
      
      calculateDates();
    }
  }, [lmp, cycleLength]);

  // Handle kick counter
  const handleKick = () => {
    setKickCount(prev => prev + 1);
  };

  const resetKickCount = () => {
    if (kickCount > 0) {
      setKickHistory(prev => [
        { count: kickCount, timestamp: new Date().toISOString() },
        ...prev.slice(0, 9) // Keep only last 10 records
      ]);
      setKickCount(0);
    }
  };

  // Handle contraction timer
  const toggleContractionTimer = () => {
    if (isRunning) {
      // Stop the timer
      const endTime = new Date();
      const duration = Math.round((endTime - contractionStart) / 1000); // in seconds
      
      setContractions(prev => [
        {
          start: contractionStart.toISOString(),
          end: endTime.toISOString(),
          duration
        },
        ...prev.slice(0, 9) // Keep only last 10 records
      ]);
      
      setContractionStart(null);
    } else {
      // Start the timer
      setContractionStart(new Date());
    }
    setIsRunning(!isRunning);
  };

  // Format duration for display
  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Calculate average contraction interval
  const calculateAverageInterval = () => {
    if (contractions.length < 2) return 'N/A';
    
    const intervals = [];
    for (let i = 1; i < contractions.length; i++) {
      const prevEnd = new Date(contractions[i - 1].end);
      const currentStart = new Date(contractions[i].start);
      const interval = (currentStart - prevEnd) / 1000 / 60; // in minutes
      intervals.push(interval);
    }
    
    const avg = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    return `${avg.toFixed(1)} mins`;
  };

  return (
    <div className="prenatal-care">
      {/* Patient Info Bar */}
      <div className="patient-info-bar">
        <div className="patient-field">
          <label htmlFor="motherName">Mother's Name</label>
          <input
            id="motherName"
            type="text"
            value={motherName}
            onChange={onNameChange}
            className="patient-input"
            placeholder="Enter mother's name"
          />
        </div>
        <div className="patient-field">
          <label>Gestational Age</label>
          <div>{ga.weeks} weeks {ga.days} days</div>
        </div>
        <div className="patient-field">
          <label>EDD</label>
          <div>{edd ? format(new Date(edd), 'MMM d, yyyy') : 'N/A'}</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button
          className={`tab ${activeTab === 'kick-counter' ? 'active' : ''}`}
          onClick={() => setActiveTab('kick-counter')}
        >
          Kick Counter
        </button>
        <button
          className={`tab ${activeTab === 'contractions' ? 'active' : ''}`}
          onClick={() => setActiveTab('contractions')}
        >
          Contraction Timer
        </button>
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {activeTab === 'kick-counter' && (
          <div className="kick-counter-section">
            <h2>Fetal Kick Counter</h2>
            <div className="kick-counter">
              <div className="kick-count">{kickCount}</div>
              <div className="kick-buttons">
                <button className="btn btn-primary kick-button" onClick={handleKick}>
                  Kick Detected
                </button>
                <button 
                  className="btn reset-button" 
                  onClick={resetKickCount}
                  disabled={kickCount === 0}
                >
                  Reset Counter
                </button>
              </div>
              
              <div className="kick-tips">
                <h3>Kick Counting Guidelines</h3>
                <p>Count how many times you feel your baby move in one hour. If you don't feel at least 10 movements in 2 hours, contact your healthcare provider.</p>
                
                {kickHistory.length > 0 && (
                  <div className="kick-history">
                    <h4>Recent Counts</h4>
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Time</th>
                          <th>Kick Count</th>
                        </tr>
                      </thead>
                      <tbody>
                        {kickHistory.map((record, index) => (
                          <tr key={index}>
                            <td>{format(parseISO(record.timestamp), 'MMM d, yyyy')}</td>
                            <td>{format(parseISO(record.timestamp), 'h:mm a')}</td>
                            <td>{record.count} kicks</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'contractions' && (
          <div className="contraction-section">
            <h2>Contraction Timer</h2>
            <div className="contraction-timer">
              <div className="timer-display">
                {isRunning ? (
                  <div>
                    <div className="timer">Timing contraction...</div>
                    <div className="duration">{formatDuration(Math.floor((new Date() - contractionStart) / 1000))}</div>
                  </div>
                ) : (
                  <div>Press start when contraction begins</div>
                )}
              </div>
              
              <div className="contraction-buttons">
                <button 
                  className={`btn ${isRunning ? 'btn-danger' : 'btn-primary'}`}
                  onClick={toggleContractionTimer}
                >
                  {isRunning ? 'Stop' : 'Start'} Contraction
                </button>
              </div>
              
              {contractions.length > 0 && (
                <div className="contraction-log">
                  <h3>Contraction Log</h3>
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Time</th>
                        <th>Duration</th>
                      </tr>
                    </thead>
                    <tbody>
                      {contractions.map((contraction, index) => (
                        <tr key={index}>
                          <td>{format(parseISO(contraction.start), 'h:mm a')}</td>
                          <td>{formatDuration(contraction.duration)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  
                  <div className="contraction-stats">
                    <p><strong>Average Interval:</strong> {calculateAverageInterval()}</p>
                    <p><strong>Contractions in last hour:</strong> {
                      contractions.filter(c => 
                        (new Date() - new Date(c.start)) < 60 * 60 * 1000
                      ).length
                    }</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

PrenatalCare.propTypes = {
  motherName: PropTypes.string.isRequired,
  onNameChange: PropTypes.func.isRequired,
  initialGa: PropTypes.shape({
    weeks: PropTypes.number,
    days: PropTypes.number
  }),
  initialEdd: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.instanceOf(Date)
  ])
};

PrenatalCare.defaultProps = {
  initialGa: { weeks: 0, days: 0 },
  initialEdd: null
};

export default PrenatalCare;