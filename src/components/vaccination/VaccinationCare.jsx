import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { formatDate, formatGA } from '../../shared/utils';
import '../../styles/VaccinationCare.css';

// Vaccine schedule data
const VACCINE_SCHEDULE = [
  { 
    id: 'tt1', 
    name: 'Tetanus Toxoid 1', 
    recommendedWeek: 'As early as possible',
    description: 'First dose of tetanus vaccine to protect mother and baby',
    administered: false, 
    date: '',
    dueDate: '',
    status: 'pending'
  },
  { 
    id: 'tt2', 
    name: 'Tetanus Toxoid 2', 
    recommendedWeek: '4 weeks after TT1',
    description: 'Second dose of tetanus vaccine',
    administered: false, 
    date: '',
    dueDate: '',
    status: 'pending'
  },
  { 
    id: 'tt3', 
    name: 'Tetanus Toxoid 3', 
    recommendedWeek: '6-12 months after TT2',
    description: 'Third dose of tetanus vaccine for complete protection',
    administered: false, 
    date: '',
    dueDate: '',
    status: 'pending'
  },
  { 
    id: 'influenza', 
    name: 'Influenza', 
    recommendedWeek: 'Any trimester during flu season',
    description: 'Seasonal flu vaccine to protect mother and baby',
    administered: false, 
    date: '',
    dueDate: '',
    status: 'pending'
  },
  { 
    id: 'covid', 
    name: 'COVID-19', 
    recommendedWeek: 'Any trimester',
    description: 'COVID-19 vaccine to protect mother and baby',
    administered: false, 
    date: '',
    dueDate: '',
    status: 'pending'
  },
  { 
    id: 'tdap', 
    name: 'Tdap (Whooping Cough)', 
    recommendedWeek: '27-36 weeks (preferably early in this window)',
    description: 'Protects against tetanus, diphtheria, and pertussis',
    administered: false, 
    date: '',
    dueDate: '',
    status: 'pending'
  }
];

// AEFI (Adverse Event Following Immunization) symptoms
const AEFI_SYMPTOMS = [
  'Pain at injection site',
  'Redness or swelling',
  'Fever',
  'Fatigue',
  'Headache',
  'Muscle pain',
  'Joint pain',
  'Nausea',
  'Dizziness',
  'Fainting',
  'Rash',
  'Difficulty breathing',
  'Swelling of face/throat',
  'Rapid heartbeat',
  'Other'
];

const VaccinationCare = ({ motherName, ga }) => {
  const [vaccines, setVaccines] = useState(() => {
    // Load saved vaccines from localStorage or use default
    try {
      const saved = localStorage.getItem('prenatalVaccines');
      return saved ? JSON.parse(saved) : VACCINE_SCHEDULE;
    } catch (e) {
      console.error('Error loading vaccines:', e);
      return VACCINE_SCHEDULE;
    }
  });
  
  const [showAEFIForm, setShowAEFIForm] = useState(false);
  const [selectedVaccineForAEFI, setSelectedVaccineForAEFI] = useState('');
  const [aefiData, setAefiData] = useState({
    date: new Date().toISOString().split('T')[0],
    symptoms: [],
    severity: 'mild',
    notes: '',
    actionTaken: ''
  });
  
  const [activeTab, setActiveTab] = useState('schedule');
  const [aefiReports, setAefiReports] = useState([]);

  // Save vaccines to localStorage when they change
  useEffect(() => {
    try {
      localStorage.setItem('prenatalVaccines', JSON.stringify(vaccines));
    } catch (e) {
      console.error('Error saving vaccines:', e);
    }
  }, [vaccines]);

  // Load AEFI reports from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('aefiReports');
      if (saved) {
        setAefiReports(JSON.parse(saved));
      }
    } catch (e) {
      console.error('Error loading AEFI reports:', e);
    }
  }, []);

  // Save AEFI reports to localStorage when they change
  useEffect(() => {
    try {
      localStorage.setItem('aefiReports', JSON.stringify(aefiReports));
    } catch (e) {
      console.error('Error saving AEFI reports:', e);
    }
  }, [aefiReports]);

  const handleVaccineAdministered = (vaccineId) => {
    const vaccine = vaccines.find(v => v.id === vaccineId);
    if (!vaccine) return;

    if (vaccine.administered) {
      // If already administered, mark as not administered
      setVaccines(vaccines.map(v => 
        v.id === vaccineId 
          ? { ...v, administered: false, date: '', status: 'pending' } 
          : v
      ));
    } else {
      // Mark as administered
      const today = new Date().toISOString().split('T')[0];
      setVaccines(vaccines.map(v => 
        v.id === vaccineId 
          ? { 
              ...v, 
              administered: true, 
              date: today,
              status: 'completed',
              // Set due date for next dose if applicable
              dueDate: getNextDoseDueDate(vaccineId, today)
            } 
          : v
      ));
    }
  };

  const getNextDoseDueDate = (vaccineId, adminDate) => {
    const adminDateObj = new Date(adminDate);
    
    switch(vaccineId) {
      case 'tt1':
        // TT2 is due 4 weeks after TT1
        adminDateObj.setDate(adminDateObj.getDate() + 28);
        return adminDateObj.toISOString().split('T')[0];
        
      case 'tt2':
        // TT3 is due 6-12 months after TT2
        adminDateObj.setMonth(adminDateObj.getMonth() + 6);
        return adminDateObj.toISOString().split('T')[0];
        
      default:
        return '';
    }
  };

  const handleAEFIFormOpen = (vaccineId) => {
    setSelectedVaccineForAEFI(vaccineId);
    setShowAEFIForm(true);
  };

  const handleAEFIFormClose = () => {
    setShowAEFIForm(false);
    setSelectedVaccineForAEFI('');
    setAefiData({
      date: new Date().toISOString().split('T')[0],
      symptoms: [],
      severity: 'mild',
      notes: '',
      actionTaken: ''
    });
  };

  const handleAEFISubmit = (e) => {
    e.preventDefault();
    
    if (!selectedVaccineForAEFI) return;
    
    const vaccine = vaccines.find(v => v.id === selectedVaccineForAEFI);
    if (!vaccine) return;
    
    const report = {
      id: Date.now(),
      vaccineId: selectedVaccineForAEFI,
      vaccineName: vaccine.name,
      date: aefiData.date,
      symptoms: [...aefiData.symptoms],
      severity: aefiData.severity,
      notes: aefiData.notes,
      actionTaken: aefiData.actionTaken,
      reportedAt: new Date().toISOString()
    };
    
    setAefiReports([report, ...aefiReports]);
    
    // Update vaccine status if needed
    if (aefiData.severity === 'severe') {
      setVaccines(vaccines.map(v => 
        v.id === selectedVaccineForAEFI 
          ? { ...v, status: 'aefi-severe' } 
          : v
      ));
    }
    
    handleAEFIFormClose();
  };

  const toggleSymptom = (symptom) => {
    setAefiData(prev => ({
      ...prev,
      symptoms: prev.symptoms.includes(symptom)
        ? prev.symptoms.filter(s => s !== symptom)
        : [...prev.symptoms, symptom]
    }));
  };

  const getVaccineStatus = (vaccine) => {
    if (vaccine.status === 'aefi-severe') return 'severe-aefi';
    if (vaccine.administered) return 'administered';
    if (vaccine.dueDate && new Date(vaccine.dueDate) <= new Date()) return 'overdue';
    return 'pending';
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'administered':
        return <span className="status-badge administered">✓ Administered</span>;
      case 'overdue':
        return <span className="status-badge overdue">⚠️ Overdue</span>;
      case 'severe-aefi':
        return <span className="status-badge severe-aefi">⚠️ Severe AEFI Reported</span>;
      default:
        return <span className="status-badge pending">Pending</span>;
    }
  };

  const getVaccineCardClass = (status) => {
    switch(status) {
      case 'administered':
        return 'vaccine-card administered';
      case 'overdue':
        return 'vaccine-card overdue';
      case 'severe-aefi':
        return 'vaccine-card severe-aefi';
      default:
        return 'vaccine-card';
    }
  };

  return (
    <div className="vaccination-care">
      <div className="patient-header">
        <div className="patient-info">
          <h2>Prenatal Vaccination</h2>
          <div className="patient-details">
            {motherName && <span>👩 {motherName}</span>}
            <span>📅 GA: {formatGA(ga)}</span>
            <span>💉 Vaccines: {vaccines.filter(v => v.administered).length} of {vaccines.length}</span>
          </div>
        </div>
        
        <div className="header-actions">
          <button 
            className={`tab-toggle ${activeTab === 'schedule' ? 'active' : ''}`}
            onClick={() => setActiveTab('schedule')}
          >
            Vaccination Schedule
          </button>
          <button 
            className={`tab-toggle ${activeTab === 'aefi' ? 'active' : ''}`}
            onClick={() => setActiveTab('aefi')}
          >
            AEFI Reports
          </button>
        </div>
      </div>

      {activeTab === 'schedule' ? (
        <div className="vaccination-schedule">
          <div className="schedule-header">
            <h3>Recommended Vaccines During Pregnancy</h3>
            <p className="subtitle">
              Vaccinations help protect both mother and baby from preventable diseases.
            </p>
          </div>
          
          <div className="vaccine-list">
            {vaccines.map(vaccine => {
              const status = getVaccineStatus(vaccine);
              const cardClass = getVaccineCardClass(status);
              
              return (
                <div key={vaccine.id} className={cardClass}>
                  <div className="vaccine-info">
                    <div className="vaccine-header">
                      <h4>{vaccine.name}</h4>
                      {getStatusBadge(status)}
                    </div>
                    
                    <p className="vaccine-description">{vaccine.description}</p>
                    
                    <div className="vaccine-details">
                      <div className="detail">
                        <span className="detail-label">Recommended:</span>
                        <span className="detail-value">{vaccine.recommendedWeek}</span>
                      </div>
                      
                      {vaccine.administered && (
                        <div className="detail">
                          <span className="detail-label">Administered:</span>
                          <span className="detail-value">
                            {new Date(vaccine.date).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                      
                      {vaccine.dueDate && !vaccine.administered && (
                        <div className="detail">
                          <span className="detail-label">
                            {status === 'overdue' ? 'Overdue since:' : 'Due by:'}
                          </span>
                          <span className={`detail-value ${status === 'overdue' ? 'overdue' : ''}`}>
                            {new Date(vaccine.dueDate).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="vaccine-actions">
                    {!vaccine.administered ? (
                      <button 
                        className="btn btn-primary"
                        onClick={() => handleVaccineAdministered(vaccine.id)}
                      >
                        Mark as Administered
                      </button>
                    ) : (
                      <div className="administered-actions">
                        <button 
                          className="btn btn-outline"
                          onClick={() => handleVaccineAdministered(vaccine.id)}
                        >
                          Undo
                        </button>
                        <button 
                          className="btn btn-secondary"
                          onClick={() => handleAEFIFormOpen(vaccine.id)}
                        >
                          Report AEFI
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          
          <div className="vaccination-notes">
            <h4>Important Notes:</h4>
            <ul>
              <li>Vaccines protect both mother and baby from serious diseases</li>
              <li>Some vaccines are specifically recommended during pregnancy</li>
              <li>Report any adverse events following immunization (AEFI) to your healthcare provider</li>
              <li>Keep a record of all vaccinations received during pregnancy</li>
            </ul>
          </div>
        </div>
      ) : (
        <div className="aefi-reports">
          <div className="aefi-header">
            <h3>Adverse Event Following Immunization (AEFI) Reports</h3>
            <p className="subtitle">
              Report any adverse events experienced after vaccination.
            </p>
            
            <button 
              className="btn btn-primary"
              onClick={() => setShowAEFIForm(true)}
              disabled={!vaccines.some(v => v.administered)}
              title={!vaccines.some(v => v.administered) ? "No vaccines administered yet" : ""}
            >
              + New AEFI Report
            </button>
          </div>
          
          {aefiReports.length === 0 ? (
            <div className="no-reports">
              <p>No AEFI reports found.</p>
              <p>Report any adverse events following immunization using the button above.</p>
            </div>
          ) : (
            <div className="reports-list">
              {aefiReports.map(report => (
                <div key={report.id} className="aefi-report">
                  <div className="report-header">
                    <h4>{report.vaccineName}</h4>
                    <span className="report-date">
                      {new Date(report.date).toLocaleDateString()}
                    </span>
                  </div>
                  
                  <div className="report-details">
                    <div className="detail">
                      <span className="detail-label">Severity:</span>
                      <span className={`severity ${report.severity}`}>
                        {report.severity.charAt(0).toUpperCase() + report.severity.slice(1)}
                      </span>
                    </div>
                    
                    <div className="detail">
                      <span className="detail-label">Symptoms:</span>
                      <span className="symptoms">
                        {report.symptoms.join(', ')}
                      </span>
                    </div>
                    
                    {report.notes && (
                      <div className="detail">
                        <span className="detail-label">Notes:</span>
                        <p className="notes">{report.notes}</p>
                      </div>
                    )}
                    
                    {report.actionTaken && (
                      <div className="detail">
                        <span className="detail-label">Action Taken:</span>
                        <p className="action-taken">{report.actionTaken}</p>
                      </div>
                    )}
                  </div>
                  
                  <div className="report-footer">
                    <span className="reported-date">
                      Reported on {new Date(report.reportedAt).toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      
      {/* AEFI Report Modal */}
      {showAEFIForm && (
        <div className="modal-overlay">
          <div className="aefi-form-modal">
            <div className="modal-header">
              <h3>Report Adverse Event</h3>
              <button 
                className="close-button"
                onClick={handleAEFIFormClose}
                aria-label="Close"
              >
                &times;
              </button>
            </div>
            
            <form onSubmit={handleAEFISubmit} className="aefi-form">
              <div className="form-group">
                <label htmlFor="vaccine">Vaccine</label>
                <select
                  id="vaccine"
                  value={selectedVaccineForAEFI}
                  onChange={(e) => setSelectedVaccineForAEFI(e.target.value)}
                  required
                  disabled={!!selectedVaccineForAEFI}
                >
                  <option value="">Select vaccine</option>
                  {vaccines
                    .filter(v => v.administered)
                    .map(vaccine => (
                      <option key={vaccine.id} value={vaccine.id}>
                        {vaccine.name} ({new Date(vaccine.date).toLocaleDateString()})
                      </option>
                    ))}
                </select>
              </div>
              
              <div className="form-group">
                <label htmlFor="date">Date of Vaccination</label>
                <input
                  type="date"
                  id="date"
                  value={aefiData.date}
                  onChange={(e) => setAefiData({...aefiData, date: e.target.value})}
                  required
                  max={new Date().toISOString().split('T')[0]}
                />
              </div>
              
              <div className="form-group">
                <label>Symptoms Experienced</label>
                <div className="symptoms-grid">
                  {AEFI_SYMPTOMS.map(symptom => (
                    <label key={symptom} className="symptom-checkbox">
                      <input
                        type="checkbox"
                        checked={aefiData.symptoms.includes(symptom)}
                        onChange={() => toggleSymptom(symptom)}
                      />
                      <span className="checkmark"></span>
                      {symptom}
                    </label>
                  ))}
                </div>
              </div>
              
              <div className="form-group">
                <label htmlFor="severity">Severity</label>
                <select
                  id="severity"
                  value={aefiData.severity}
                  onChange={(e) => setAefiData({...aefiData, severity: e.target.value})}
                  required
                >
                  <option value="mild">Mild (no medical care needed)</option>
                  <option value="moderate">Moderate (medical care needed)</option>
                  <option value="severe">Severe (hospitalization required)</option>
                </select>
              </div>
              
              <div className="form-group">
                <label htmlFor="actionTaken">Action Taken</label>
                <textarea
                  id="actionTaken"
                  placeholder="Describe any treatment or medical care received"
                  value={aefiData.actionTaken}
                  onChange={(e) => setAefiData({...aefiData, actionTaken: e.target.value})}
                  rows="3"
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="notes">Additional Notes</label>
                <textarea
                  id="notes"
                  placeholder="Any other details about the adverse event"
                  value={aefiData.notes}
                  onChange={(e) => setAefiData({...aefiData, notes: e.target.value})}
                  rows="3"
                />
              </div>
              
              <div className="form-actions">
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={handleAEFIFormClose}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={aefiData.symptoms.length === 0}
                >
                  Submit Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

VaccinationCare.propTypes = {
  motherName: PropTypes.string,
  ga: PropTypes.shape({
    weeks: PropTypes.number,
    days: PropTypes.number
  })
};

export default VaccinationCare;
