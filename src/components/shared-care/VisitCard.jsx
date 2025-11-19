import React from 'react';

const VisitCard = ({ language, viewMode, ga, onSaveNotes, savedNotes }) => {
  const ancContacts = [
    { week: 12, title: 'Contact 1', weekRange: '≤12 weeks' },
    { week: 20, title: 'Contact 2', weekRange: '20 weeks' },
    { week: 26, title: 'Contact 3', weekRange: '26 weeks' },
    { week: 30, title: 'Contact 4', weekRange: '30 weeks' },
    { week: 34, title: 'Contact 5', weekRange: '34 weeks' },
    { week: 36, title: 'Contact 6', weekRange: '36 weeks' },
    { week: 38, title: 'Contact 7', weekRange: '38 weeks' },
    { week: 40, title: 'Contact 8', weekRange: '40 weeks' }
  ];

  const motherActions = {
    12: ['Attend early (before 12 weeks)', 'Bring health card', 'Start iron–folic acid'],
    20: ['Continue iron–folic acid', 'Report any danger signs', 'Ask questions about fetal development'],
    26: ['Maintain good diet', 'Attend even if feeling healthy', 'Discuss any discomfort'],
    30: ['Start preparing for delivery', 'Identify birth facility and transport', 'Review danger signs'],
    34: ['Finalize birth plan', 'Pack essential delivery items', 'Avoid heavy physical work'],
    36: ['Monitor fetal movement daily', 'Stay close to health facility', 'Report immediately if labor starts early'],
    38: ['Be ready for delivery anytime', 'Keep emergency contacts available', 'Rest and hydrate well'],
    40: ['Go to facility if labor begins', 'Do not wait beyond expected due date', 'Follow advice for safe delivery']
  };

  const clinicianActions = {
    12: ['Confirm pregnancy and calculate GA', 'Record BP, weight, baseline vitals', 'Order baseline lab tests', 'Update vaccination card', 'Counsel on danger signs'],
    20: ['Measure BP and weight', 'Assess fetal growth', 'Offer tetanus per schedule', 'Counsel on nutrition', 'Update records'],
    26: ['Repeat lab tests if needed', 'Screen for anemia', 'Auscultate fetal heartbeat', 'Assess fetal growth', 'Document findings'],
    30: ['BP check', 'Weight and fundal height', 'Counsel on birth preparedness', 'Review birth plan', 'Update vaccination status'],
    34: ['Determine fetal position', 'Screen for complications', 'Review and finalize birth plan', 'Assess readiness for delivery', 'Document concerns'],
    36: ['Fetal movement assessment', 'BP and urine check', 'Counsel about labor signs', 'Confirm birth facility choice', 'Update records'],
    38: ['Check fetal wellbeing', 'Confirm birth preparedness', 'Final clinical assessment', 'Document readiness', 'Provide final counseling'],
    40: ['Final fetal assessment', 'Decide on timing of delivery', 'Review delivery plan', 'Document final visit', 'Schedule follow-up if needed']
  };

  const getNextUpcomingVisit = () => {
    if (!ga) return null;
    return ancContacts.find(contact => ga.weeks < contact.week) || null;
  };

  const nextUpcoming = getNextUpcomingVisit();

  const isUpcoming = (contact) => {
    return nextUpcoming && contact.week === nextUpcoming.week;
  };

  return (
    <div className="section-card">
      <div className="section-header">
        <h2 className="section-title">ANC Visit (WHO 8 Contacts)</h2>
      </div>
      
      <div className="anc-timeline">
        {ancContacts.map((contact) => (
          <div
            key={contact.week}
            className={`anc-timeline-item ${isUpcoming(contact) ? 'upcoming' : ''}`}
          >
            {isUpcoming(contact) && (
              <div className="upcoming-badge-timeline">Next Visit</div>
            )}
            
            <div className="timeline-header">
              <h3 className="timeline-title">{contact.title} — Week {contact.weekRange}</h3>
            </div>

            <div className="two-column-layout timeline-content">
              <div className={`mother-column ${viewMode === 'clinician' ? 'hidden' : ''}`}>
                <div className="column-badge mother-badge">👩 Mother</div>
                <div className="column-content">
                  <h4>What you must do:</h4>
                  <ul>
                    {motherActions[contact.week].map((action, idx) => (
                      <li key={idx}>{action}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className={`clinician-column ${viewMode === 'mother' ? 'hidden' : ''}`}>
                <div className="column-badge clinician-badge">👨‍⚕️ Clinician</div>
                <div className="column-content">
                  <h4>Clinical Actions Checklist:</h4>
                  <div className="checklist-box">
                    {clinicianActions[contact.week].map((action, idx) => (
                      <label key={idx}>
                        <input type="checkbox" /> {action}
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {viewMode !== 'mother' && (
        <div className="clinician-notes-section">
          <h4>Clinician Notes:</h4>
          <textarea
            className="notes-textarea"
            placeholder="Enter visit notes here..."
            value={savedNotes || ''}
            onChange={(e) => onSaveNotes(e.target.value)}
            rows="4"
          />
        </div>
      )}
    </div>
  );
};

export default VisitCard;

