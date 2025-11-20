import React, { useState } from 'react';

const ImmunizationCard = ({ language, viewMode, ga, onSaveNotes, savedNotes }) => {
  const [childAge, setChildAge] = useState('');
  const [pastDoses, _setPastDoses] = useState({});
  const [catchUpResult, setCatchUpResult] = useState(null);

  const epiSchedule = [
    { vaccine: 'BCG', age: 'Birth', dose: '1' },
    { vaccine: 'OPV-0', age: 'Birth', dose: '1' },
    { vaccine: 'Penta-1', age: '6 weeks', dose: '1' },
    { vaccine: 'OPV-1', age: '6 weeks', dose: '1' },
    { vaccine: 'PCV-1', age: '6 weeks', dose: '1' },
    { vaccine: 'Rota-1', age: '6 weeks', dose: '1' },
    { vaccine: 'Penta-2', age: '10 weeks', dose: '2' },
    { vaccine: 'OPV-2', age: '10 weeks', dose: '2' },
    { vaccine: 'PCV-2', age: '10 weeks', dose: '2' },
    { vaccine: 'Rota-2', age: '10 weeks', dose: '2' },
    { vaccine: 'Penta-3', age: '14 weeks', dose: '3' },
    { vaccine: 'OPV-3', age: '14 weeks', dose: '3' },
    { vaccine: 'PCV-3', age: '14 weeks', dose: '3' },
    { vaccine: 'MR-1', age: '9 months', dose: '1' },
    { vaccine: 'MR-2', age: '15 months', dose: '2' },
    { vaccine: 'HPV (girls)', age: '14 years', dose: '2 doses' },
    { vaccine: 'Td', age: 'Pregnant women', dose: 'Per schedule' }
  ];

  const calculateCatchUp = () => {
    if (!childAge) {
      alert('Please enter child age');
      return;
    }

    // Simple catch-up logic (in real implementation, this would be more sophisticated)
    const ageWeeks = parseInt(childAge) || 0;
    const needed = epiSchedule.filter(v => {
      const vaccineAge = v.age.includes('weeks') ? parseInt(v.age) : 
                         v.age === 'Birth' ? 0 :
                         v.age.includes('months') ? parseInt(v.age) * 4 : 0;
      return vaccineAge <= ageWeeks && !pastDoses[v.vaccine];
    });

    setCatchUpResult({
      age: childAge,
      needed: needed,
      message: `Child is ${childAge} weeks old. Give missed doses without restarting series.`
    });
  };

  return (
    <div className="section-card">
      <div className="section-header">
        <h2 className="section-title">Immunization (Ethiopia EPI Summary)</h2>
      </div>

      <div className="two-column-layout">
        <div className={`mother-column ${viewMode === 'clinician' ? 'hidden' : ''}`}>
          <div className="column-badge mother-badge">👩 Mother</div>
          <div className="column-content">
            <h4>Vaccination Schedule:</h4>
            <div className="immunization-schedule-simple">
              <ul>
                <li><strong>Birth:</strong> BCG, OPV-0</li>
                <li><strong>6 weeks:</strong> Penta-1, OPV-1, PCV-1, Rota-1</li>
                <li><strong>10 weeks:</strong> Penta-2, OPV-2, PCV-2, Rota-2</li>
                <li><strong>14 weeks:</strong> Penta-3, OPV-3, PCV-3</li>
                <li><strong>9 months:</strong> MR-1</li>
                <li><strong>15 months:</strong> MR-2</li>
                <li><strong>14 years (girls):</strong> HPV (2 doses)</li>
                <li><strong>Pregnancy:</strong> Td per schedule</li>
              </ul>
            </div>
            <h4>Important Reminders:</h4>
            <ul>
              <li>Bring your vaccination card to every visit</li>
              <li>Return for missed doses — you can catch up without restarting</li>
              <li>Keep the card safe — it's needed for school and travel</li>
              <li>Ask questions if you're unsure about any vaccine</li>
            </ul>
          </div>
        </div>

        <div className={`clinician-column ${viewMode === 'mother' ? 'hidden' : ''}`}>
          <div className="column-badge clinician-badge">👨‍⚕️ Clinician</div>
          <div className="column-content">
            <h4>Vaccine Recording Checklist:</h4>
            <div className="vaccine-recording-form">
              <div className="form-row">
                <label>Vaccine Name: <input type="text" /></label>
                <label>Batch Number: <input type="text" /></label>
              </div>
              <div className="form-row">
                <label>Expiry Date: <input type="date" /></label>
                <label>Lot Number: <input type="text" /></label>
              </div>
              <div className="form-row">
                <label>Route: 
                  <select>
                    <option>IM</option>
                    <option>Oral</option>
                    <option>SC</option>
                  </select>
                </label>
                <label>Site: <input type="text" placeholder="e.g., Left arm" /></label>
              </div>
            </div>

            <h4>Catch-Up Vaccination Helper:</h4>
            <div className="catch-up-helper">
              <label>
                Child's Current Age (weeks):
                <input
                  type="number"
                  value={childAge}
                  onChange={(e) => setChildAge(e.target.value)}
                  placeholder="Enter age in weeks"
                />
              </label>
              <button className="action-button" onClick={calculateCatchUp}>
                Calculate Catch-Up Vaccines
              </button>
              
              {catchUpResult && (
                <div className="catch-up-result">
                  <p><strong>{catchUpResult.message}</strong></p>
                  <ul>
                    {catchUpResult.needed.map((v, idx) => (
                      <li key={idx}>{v.vaccine} (due at {v.age})</li>
                    ))}
                  </ul>
                  <p><strong>Note:</strong> Give missed doses without restarting the series.</p>
                </div>
              )}
            </div>

            <h4>AEFI Immediate Actions:</h4>
            <ol>
              <li>Provide immediate care</li>
              <li>Document vaccine batch and lot numbers</li>
              <li>Preserve cold-chain logs</li>
              <li>Complete AEFI form within 24 hours</li>
              <li>Report to district EPI manager</li>
            </ol>
          </div>
        </div>
      </div>

      {viewMode !== 'mother' && (
        <div className="clinician-notes-section">
          <h4>Immunization Notes:</h4>
          <textarea
            className="notes-textarea"
            placeholder="Enter immunization notes here..."
            value={savedNotes || ''}
            onChange={(e) => onSaveNotes(e.target.value)}
            rows="3"
          />
        </div>
      )}
    </div>
  );
};

export default ImmunizationCard;

