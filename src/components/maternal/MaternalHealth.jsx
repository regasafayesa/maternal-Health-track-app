import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { formatDate, formatGA } from '../../shared/utils';
import '../../styles/MaternalHealth.css';
import '../prenatal/PrenatalCare.jsx';
import PrenatalCare from '../prenatal/PrenatalCare.jsx';

const MaternalHealth = ({ motherName, ga, edd }) => {
  const [vitals, setVitals] = useState({
    bloodPressure: { systolic: '', diastolic: '' },
    weight: '',
    fundalHeight: '',
    fetalHeartRate: '',
    notes: '',
    lastMenstrualPeriod: '',
    urineTest: {
      protein: '',
      glucose: '',
      leukocytes: ''
    },
    symptoms: []
  });

  const [activeTab, setActiveTab] = useState('vitals');
  const [savedVisits, setSavedVisits] = useState([]);

  // Load saved visits from localStorage on component mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('maternalVisits');
      if (saved) {
        setSavedVisits(JSON.parse(saved));
      }
    } catch (e) {
      console.error('Error loading saved visits:', e);
    }
  }, []);

  const handleVitalChange = (field, value) => {
    setVitals(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleBPChange = (type, value) => {
    setVitals(prev => ({
      ...prev,
      bloodPressure: {
        ...prev.bloodPressure,
        [type]: value
      }
    }));
  };

  const handleUrineTestChange = (field, value) => {
    setVitals(prev => ({
      ...prev,
      urineTest: {
        ...prev.urineTest,
        [field]: value
      }
    }));
  };

  const toggleSymptom = (symptom) => {
    setVitals(prev => ({
      ...prev,
      symptoms: prev.symptoms.includes(symptom)
        ? prev.symptoms.filter(s => s !== symptom)
        : [...prev.symptoms, symptom]
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const visitData = {
      id: Date.now(),
      date: new Date().toISOString(),
      ...vitals
    };

    const updatedVisits = [visitData, ...savedVisits].slice(0, 10); // Keep last 10 visits
    
    try {
      localStorage.setItem('maternalVisits', JSON.stringify(updatedVisits));
      setSavedVisits(updatedVisits);
      
      // Reset form
      setVitals({
        bloodPressure: { systolic: '', diastolic: '' },
        weight: '',
        fundalHeight: '',
        fetalHeartRate: '',
        notes: '',
        lastMenstrualPeriod: '',
        urineTest: {
          protein: '',
          glucose: '',
          leukocytes: ''
        },
        symptoms: []
      });
      
      // alert('Visit saved successfully!');
    } catch (e) {
      console.error('Error saving visit:', e);
      alert('Failed to save visit. Please try again.');
    }
  };

  const getBPCategory = (systolic, diastolic) => {
    if (!systolic || !diastolic) return '';
    
    const sys = parseInt(systolic);
    const dia = parseInt(diastolic);
    
    if (sys < 90 || dia < 60) return 'Low Blood Pressure';
    if (sys < 120 && dia < 80) return 'Normal';
    if (sys < 130 && dia < 80) return 'Elevated';
    if (sys < 140 || dia < 90) return 'High Blood Pressure (Stage 1)';
    return 'High Blood Pressure (Stage 2)';
  };

  const SYMPTOMS = [
    'Headache', 'Blurred vision', 'Swelling in hands/face', 'Abdominal pain',
    'Nausea/Vomiting', 'Decreased fetal movement', 'Vaginal bleeding',
    'Contractions', 'Fluid leakage', 'Dizziness', 'Fever', 'Other'
  ];

  return (
    <div className="maternal-health">
      <div className="patient-header">
        <div className="patient-info">
          <h2>{motherName || 'Prenatal Care'}</h2>
          <div className="patient-details">
            <span>GA: {formatGA(ga)}</span>
            <span>EDD: {formatDate(edd)}</span>
            <span>Visit Date: {new Date().toLocaleDateString()}</span>
          </div>
        </div>
        
        <div className="header-actions">
          <button 
            className={`tab-toggle ${activeTab === 'vitals' ? 'active' : ''}`}
            onClick={() => setActiveTab('vitals')}
          >
            Vital Signs
          </button>
          <button 
            className={`tab-toggle ${activeTab === 'history' ? 'active' : ''}`}
            onClick={() => setActiveTab('history')}
          >
            Visit History
          </button>
        </div>
      </div>

      {activeTab === 'vitals' ? (
        <form onSubmit={handleSubmit} className="vitals-form">
          <div className="form-section">
            <h3>Vital Signs</h3>
            <PrenatalCare/>
            <div className="form-row">
              <div className="form-group">
                <label>Blood Pressure (mmHg)</label>
                <div className="bp-inputs">
                  <input
                    type="number"
                    placeholder="Systolic"
                    value={vitals.bloodPressure.systolic}
                    onChange={(e) => handleBPChange('systolic', e.target.value)}
                    min="50"
                    max="250"
                  />
                  <span>/</span>
                  <input
                    type="number"
                    placeholder="Diastolic"
                    value={vitals.bloodPressure.diastolic}
                    onChange={(e) => handleBPChange('diastolic', e.target.value)}
                    min="30"
                    max="150"
                  />
                </div>
                {vitals.bloodPressure.systolic && vitals.bloodPressure.diastolic && (
                  <div className="bp-status">
                    {getBPCategory(vitals.bloodPressure.systolic, vitals.bloodPressure.diastolic)}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label>Weight (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  value={vitals.weight}
                  onChange={(e) => handleVitalChange('weight', e.target.value)}
                  min="30"
                  max="200"
                />
              </div>

              <div className="form-group">
                <label>Fundal Height (cm)</label>
                <input
                  type="number"
                  value={vitals.fundalHeight}
                  onChange={(e) => handleVitalChange('fundalHeight', e.target.value)}
                  min="0"
                  max="50"
                />
                {vitals.fundalHeight && ga && (
                  <div className={`height-status ${
                    Math.abs(vitals.fundalHeight - ga.weeks) > 3 ? 'warning' : ''
                  }`}>
                    {vitals.fundalHeight < ga.weeks - 3 ? 'Small for dates' : 
                     vitals.fundalHeight > ga.weeks + 3 ? 'Large for dates' : 'Normal for dates'}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label>Fetal Heart Rate (bpm)</label>
                <input
                  type="number"
                  value={vitals.fetalHeartRate}
                  onChange={(e) => handleVitalChange('fetalHeartRate', e.target.value)}
                  min="60"
                  max="200"
                />
                {vitals.fetalHeartRate && (
                  <div className={`fhr-status ${
                    vitals.fetalHeartRate < 110 || vitals.fetalHeartRate > 160 ? 'warning' : ''
                  }`}>
                    {vitals.fetalHeartRate < 110 ? 'Bradycardia' : 
                     vitals.fetalHeartRate > 160 ? 'Tachycardia' : 'Normal'}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3>Urine Test</h3>
            <div className="form-row">
              <div className="form-group">
                <label>Protein</label>
                <select
                  value={vitals.urineTest.protein}
                  onChange={(e) => handleUrineTestChange('protein', e.target.value)}
                >
                  <option value="">Select</option>
                  <option value="negative">Negative</option>
                  <option value="trace">Trace</option>
                  <option value="1+">1+</option>
                  <option value="2+">2+</option>
                  <option value="3+">3+</option>
                  <option value="4+">4+</option>
                </select>
              </div>

              <div className="form-group">
                <label>Glucose</label>
                <select
                  value={vitals.urineTest.glucose}
                  onChange={(e) => handleUrineTestChange('glucose', e.target.value)}
                >
                  <option value="">Select</option>
                  <option value="negative">Negative</option>
                  <option value="trace">Trace</option>
                  <option value="1+">1+</option>
                  <option value="2+">2+</option>
                  <option value="3+">3+</option>
                  <option value="4+">4+</option>
                </select>
              </div>

              <div className="form-group">
                <label>Leukocytes</label>
                <select
                  value={vitals.urineTest.leukocytes}
                  onChange={(e) => handleUrineTestChange('leukocytes', e.target.value)}
                >
                  <option value="">Select</option>
                  <option value="negative">Negative</option>
                  <option value="trace">Trace</option>
                  <option value="1+">1+</option>
                  <option value="2+">2+</option>
                  <option value="3+">3+</option>
                </select>
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3>Symptoms</h3>
            <div className="symptoms-grid">
              {SYMPTOMS.map(symptom => (
                <label key={symptom} className="symptom-checkbox">
                  <input
                    type="checkbox"
                    checked={vitals.symptoms.includes(symptom)}
                    onChange={() => toggleSymptom(symptom)}
                  />
                  <span className="checkmark"></span>
                  {symptom}
                </label>
              ))}
            </div>
          </div>

          <div className="form-section">
            <h3>Clinical Notes</h3>
            <textarea
              className="notes-input"
              placeholder="Enter clinical notes, findings, and recommendations..."
              value={vitals.notes}
              onChange={(e) => handleVitalChange('notes', e.target.value)}
              rows="4"
            />
          </div>

          <div className="form-actions">
            <button 
              type="button" 
              className="btn btn-secondary"
              onClick={() => {
                if (window.confirm('Are you sure you want to clear the form?')) {
                  setVitals({
                    bloodPressure: { systolic: '', diastolic: '' },
                    weight: '',
                    fundalHeight: '',
                    fetalHeartRate: '',
                    notes: '',
                    lastMenstrualPeriod: '',
                    urineTest: {
                      protein: '',
                      glucose: '',
                      leukocytes: ''
                    },
                    symptoms: []
                  });
                }
              }}
            >
              Clear Form
            </button>
            <button type="submit" className="btn btn-primary">
              Save Visit
            </button>
          </div>
        </form>
      ) : (
        <div className="visit-history">
          <h3>Previous Visits</h3>
          {savedVisits.length === 0 ? (
            <div className="no-visits">
              <p>No previous visits found.</p>
            </div>
          ) : (
            <div className="visits-list">
              {savedVisits.map((visit, index) => (
                <div key={visit.id} className="visit-card">
                  <div className="visit-header">
                    <h4>Visit #{savedVisits.length - index}</h4>
                    <span className="visit-date">
                      {new Date(visit.date).toLocaleDateString()}
                    </span>
                  </div>
                  
                  <div className="visit-details">
                    <div className="detail-group">
                      <span className="detail-label">Blood Pressure:</span>
                      <span className="detail-value">
                        {visit.bloodPressure.systolic || '--'}/{visit.bloodPressure.diastolic || '--'} mmHg
                      </span>
                    </div>
                    
                    <div className="detail-group">
                      <span className="detail-label">Weight:</span>
                      <span className="detail-value">
                        {visit.weight || '--'} kg
                      </span>
                    </div>
                    
                    <div className="detail-group">
                      <span className="detail-label">Fetal Heart Rate:</span>
                      <span className="detail-value">
                        {visit.fetalHeartRate || '--'} bpm
                      </span>
                    </div>
                    
                    {visit.symptoms.length > 0 && (
                      <div className="detail-group">
                        <span className="detail-label">Symptoms:</span>
                        <span className="detail-value symptoms">
                          {visit.symptoms.join(', ')}
                        </span>
                      </div>
                    )}
                    
                    {visit.notes && (
                      <div className="detail-group notes">
                        <span className="detail-label">Notes:</span>
                        <p className="detail-value">{visit.notes}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

MaternalHealth.propTypes = {
  motherName: PropTypes.string,
  ga: PropTypes.shape({
    weeks: PropTypes.number,
    days: PropTypes.number
  }),
  edd: PropTypes.shape({
    year: PropTypes.number,
    month: PropTypes.number,
    day: PropTypes.number
  })
};

export default MaternalHealth;
