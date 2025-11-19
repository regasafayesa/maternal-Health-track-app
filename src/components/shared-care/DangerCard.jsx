import React from 'react';

const DangerCard = ({ language, viewMode, emergencyPhone }) => {
  const dangerSigns = [
    {
      id: 1,
      icon: '🩸',
      title: 'Vaginal bleeding',
      motherDesc: 'Any amount of vaginal bleeding during pregnancy requires immediate medical attention.',
      motherAction: 'Go to the nearest health facility immediately. Do NOT wait. This can be a medical emergency.',
      clinicianActions: [
        'Triage immediately — assess bleeding amount and color',
        'Measure BP, HR, check for signs of shock',
        'Document time of arrival and vital signs',
        'Prepare for urgent referral to higher-level facility',
        'Notify senior clinician immediately'
      ]
    },
    {
      id: 2,
      icon: '🤯',
      title: 'Severe headache or blurred vision',
      motherDesc: 'Severe headaches or vision problems can be warning signs of serious conditions.',
      motherAction: 'Visit a health facility as soon as possible. These can be signs of high blood pressure or preeclampsia.',
      clinicianActions: [
        'Measure BP immediately (target < 140/90)',
        'Check for proteinuria if possible',
        'Assess for signs of preeclampsia/eclampsia',
        'Observe for neurological symptoms',
        'Refer to higher-level facility if severe'
      ]
    },
    {
      id: 3,
      icon: '💧',
      title: 'Swelling of hands, face, or feet',
      motherDesc: 'Excessive swelling, especially in the hands, face, or feet, needs urgent evaluation.',
      motherAction: 'Seek medical evaluation urgently. This may indicate preeclampsia.',
      clinicianActions: [
        'Measure BP',
        'Assess for pitting edema',
        'Check for proteinuria',
        'Rule out preeclampsia',
        'Document findings and refer if indicated'
      ]
    },
    {
      id: 4,
      icon: '😰',
      title: 'Severe abdominal pain',
      motherDesc: 'Severe or persistent abdominal pain during pregnancy should never be ignored.',
      motherAction: 'Go to a clinic or hospital immediately. Pain can signal serious complications.',
      clinicianActions: [
        'Assess pain location, character, duration',
        'Check for fetal heart tones',
        'Measure BP, HR, temperature',
        'Rule out placental abruption, ectopic pregnancy',
        'Refer urgently if severe or concerning findings'
      ]
    },
    {
      id: 5,
      icon: '🌡️',
      title: 'Fever',
      motherDesc: 'Fever during pregnancy can indicate infection that may affect both mother and baby.',
      motherAction: 'Visit a health center the same day. Fever can indicate infection that may harm mother or baby.',
      clinicianActions: [
        'Measure temperature accurately',
        'Assess for signs of infection (UTI, respiratory, etc.)',
        'Check fetal heart rate',
        'Consider antipyretics per protocol',
        'Treat underlying cause and monitor closely'
      ]
    },
    {
      id: 6,
      icon: '👶',
      title: 'Reduced fetal movement',
      motherDesc: 'Noticing fewer movements from your baby than usual is a sign that needs immediate attention.',
      motherAction: 'Go to a health facility right away for fetal assessment.',
      clinicianActions: [
        'Auscultate fetal heart rate immediately',
        'Perform kick count assessment',
        'Consider fetal monitoring if available',
        'Assess maternal perception of movement',
        'Refer for further assessment if indicated'
      ]
    },
    {
      id: 7,
      icon: '🤢',
      title: 'Persistent vomiting or inability to eat/drink',
      motherDesc: 'Being unable to keep food or fluids down can lead to serious dehydration.',
      motherAction: 'Seek care within 24 hours. Risk of dehydration and complications.',
      clinicianActions: [
        'Assess hydration status',
        'Check urine output, ketones if possible',
        'Measure weight and BP',
        'Consider IV fluids if severely dehydrated',
        'Monitor electrolyte balance'
      ]
    },
    {
      id: 8,
      icon: '⚡',
      title: 'Convulsions or fainting',
      motherDesc: 'Seizures or loss of consciousness are serious medical emergencies during pregnancy.',
      motherAction: 'This is an emergency — go to the nearest hospital immediately.',
      clinicianActions: [
        'Ensure patient safety during seizure',
        'Measure BP immediately after',
        'Assess for eclampsia',
        'Prepare for immediate referral',
        'Document full neurological assessment'
      ]
    }
  ];

  return (
    <div className="section-card">
      <div className="section-header">
        <h2 className="section-title">Danger Signs (8 Core Signs)</h2>
      </div>
      <div className="danger-signs-list">
        {dangerSigns.map((sign) => (
          <div key={sign.id} className="danger-sign-item">
            <div className="danger-sign-icon">{sign.icon}</div>
            <div className="two-column-layout danger-sign-layout">
              <div className={`mother-column ${viewMode === 'clinician' ? 'hidden' : ''}`}>
                <div className="column-badge mother-badge">👩 Mother</div>
                <div className="column-content">
                  <h4 className="danger-sign-title">{sign.title}</h4>
                  <p>{sign.motherDesc}</p>
                  <div className="action-box">
                    <strong>What to do:</strong> {sign.motherAction}
                  </div>
                </div>
              </div>
              <div className={`clinician-column ${viewMode === 'mother' ? 'hidden' : ''}`}>
                <div className="column-badge clinician-badge">👨‍⚕️ Clinician</div>
                <div className="column-content">
                  <h4 className="danger-sign-title">{sign.title}</h4>
                  <div className="clinician-checklist">
                    <strong>Immediate Steps:</strong>
                    <ul>
                      {sign.clinicianActions.map((action, idx) => (
                        <li key={idx}>{action}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="emergency-footer">
        <button
          className="emergency-call-button-large"
          onClick={() => window.location.href = `tel:${emergencyPhone}`}
        >
          📞 Call Emergency: {emergencyPhone}
        </button>
      </div>
    </div>
  );
};

export default DangerCard;

