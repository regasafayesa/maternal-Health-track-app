import React from 'react';
import './DangerSigns.css';

const DangerSigns = ({ onBack }) => {
  const dangerSigns = [
    {
      id: 1,
      icon: '🩸',
      title: 'Vaginal bleeding',
      description: 'Any amount of vaginal bleeding during pregnancy requires immediate medical attention.',
      action: 'Go to the nearest health facility immediately. Do NOT wait. This can be a medical emergency.'
    },
    {
      id: 2,
      icon: '🤯',
      title: 'Severe headache or blurred vision',
      description: 'Severe headaches or vision problems can be warning signs of serious conditions.',
      action: 'Visit a health facility as soon as possible. These can be signs of high blood pressure or preeclampsia.'
    },
    {
      id: 3,
      icon: '💧',
      title: 'Swelling of hands, face, or feet',
      description: 'Excessive swelling, especially in the hands, face, or feet, needs urgent evaluation.',
      action: 'Seek medical evaluation urgently. This may indicate preeclampsia.'
    },
    {
      id: 4,
      icon: '😰',
      title: 'Severe abdominal pain',
      description: 'Severe or persistent abdominal pain during pregnancy should never be ignored.',
      action: 'Go to a clinic or hospital immediately. Pain can signal serious complications.'
    },
    {
      id: 5,
      icon: '🌡️',
      title: 'Fever',
      description: 'Fever during pregnancy can indicate infection that may affect both mother and baby.',
      action: 'Visit a health center the same day. Fever can indicate infection that may harm mother or baby.'
    },
    {
      id: 6,
      icon: '👶',
      title: 'Reduced fetal movement',
      description: 'Noticing fewer movements from your baby than usual is a sign that needs immediate attention.',
      action: 'Go to a health facility right away for fetal assessment.'
    },
    {
      id: 7,
      icon: '🤢',
      title: 'Persistent vomiting or inability to eat/drink',
      description: 'Being unable to keep food or fluids down can lead to serious dehydration.',
      action: 'Seek care within 24 hours. Risk of dehydration and complications.'
    },
    {
      id: 8,
      icon: '⚡',
      title: 'Convulsions or fainting',
      description: 'Seizures or loss of consciousness are serious medical emergencies during pregnancy.',
      action: 'This is an emergency — go to the nearest hospital immediately.'
    }
  ];

  return (
    <div className="danger-signs-page">
      <div className="danger-signs-header">
        <button className="back-button" onClick={onBack}>
          ← Back to Calculator
        </button>
        <h1 className="danger-signs-title">Danger Signs During Pregnancy</h1>
        <p className="danger-signs-subtitle">
          Know the warning signs and when to seek immediate medical care
        </p>
      </div>

      <div className="danger-alert-box">
        <div className="alert-icon">⚠️</div>
        <div className="alert-content">
          <h2 className="alert-title">Seek Immediate Medical Care</h2>
          <p className="alert-message">
            If you experience ANY danger sign, seek immediate medical care.
          </p>
        </div>
      </div>

      <div className="danger-signs-container">
        {dangerSigns.map((sign) => (
          <div key={sign.id} className="danger-sign-card">
            <div className="danger-sign-icon">{sign.icon}</div>
            <div className="danger-sign-content">
              <h3 className="danger-sign-title">{sign.title}</h3>
              <p className="danger-sign-description">{sign.description}</p>
              <div className="what-to-do-box">
                <h4 className="what-to-do-title">What to Do:</h4>
                <p className="what-to-do-action">{sign.action}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="emergency-contact-reminder">
        <p>
          <strong>Emergency:</strong> If experiencing severe symptoms, do not wait. 
          Go to the nearest hospital or call emergency services immediately.
        </p>
      </div>
    </div>
  );
};

export default DangerSigns;

