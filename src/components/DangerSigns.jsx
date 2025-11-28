import React, { useState } from 'react';
import './DangerSigns.css';

const DEFAULT_EMERGENCY_CONTACTS = [
  { id: 'ambulance', label: 'Ambulance / Emergency Services', number: '', note: 'Call if life-threatening (e.g. severe bleeding, seizures, unresponsiveness)' },
  { id: 'nearest-clinic', label: 'Nearest Health Facility', number: '', note: 'Go here for urgent but not life-threatening problems' },
  { id: 'maternal-helpline', label: 'Maternal Health Helpline', number: '', note: 'Telephone advice if available in your area' }
];

const severityStyles = {
  emergency: 'badge-emergency', // red
  urgent: 'badge-urgent',       // orange
  watch: 'badge-watch'          // yellow/green
};

export default function DangerSigns({
  onBack,
  emergencyContacts = DEFAULT_EMERGENCY_CONTACTS,
  locale = 'en' // keep for future localization
}) {
  const [expanded, setExpanded] = useState({});
  const [copiedContactId, setCopiedContactId] = useState(null);

  const toggle = (id) => setExpanded((s) => ({ ...s, [id]: !s[id] }));

  const copyToClipboard = async (text, contactId) => {
    if (!text) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        // fallback
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopiedContactId(contactId);
      setTimeout(() => setCopiedContactId(null), 2500);
    } catch (err) {
      console.error('Copy failed', err);
    }
  };

  const dangerSigns = [
    {
      id: 'bleeding',
      icon: '🩸',
      title: 'Vaginal bleeding',
      severity: 'emergency',
      description: 'Any vaginal bleeding — spotting to heavy — during pregnancy may be serious and must be evaluated immediately.',
      immediateActions: [
        'Lie on your left side if possible.',
        'Do not insert anything into the vagina.',
        'If bleeding is heavy, apply gentle pressure to sanitary napkin and go to facility immediately.'
      ],
      trimesterNotes: {
        early: 'In early pregnancy bleeding may indicate miscarriage or ectopic pregnancy — urgent evaluation needed.',
        late: 'In later pregnancy bleeding may indicate placenta previa or placental abruption — life-threatening.'
      },
      action: 'Go immediately to the nearest hospital or call ambulance.'
    },
    {
      id: 'headache-vision',
      icon: '🤯',
      title: 'Severe headache, blurred vision or visual spots',
      severity: 'emergency',
      description: 'Severe or sudden headache, double/blurred vision, seeing stars or facial pain may indicate high blood pressure / preeclampsia.',
      immediateActions: [
        'Sit or lie down and try to remain calm.',
        'If you have a blood pressure monitor, check it; if systolic ≥140 or diastolic ≥90 go to facility now.',
        'Avoid driving if vision is impaired — get someone to transport you.'
      ],
      trimesterNotes: {
        any: 'Seen most commonly after 20 weeks, can be life-threatening for mother and baby.'
      },
      action: 'Visit emergency department now or call ambulance if symptoms severe.'
    },
    {
      id: 'swelling',
      icon: '💧',
      title: 'Sudden or severe swelling (hands, face, feet)',
      severity: 'urgent',
      description: 'Rapid onset swelling, especially with headache or visual changes, can mean preeclampsia and needs urgent assessment.',
      immediateActions: [
        'Remove tight clothing or rings and sit with feet elevated.',
        'Arrange transport to a health facility for blood pressure and urine testing.'
      ],
      trimesterNotes: {
        any: 'Gradual swelling can be normal; sudden or asymmetric swelling is concerning.'
      },
      action: 'Seek medical evaluation the same day; sooner if associated with headache/visual changes.'
    },
    {
      id: 'abdominal-pain',
      icon: '😰',
      title: 'Severe abdominal pain / cramping',
      severity: 'emergency',
      description: 'Intense or persistent abdominal pain may reflect complications like placental abruption, uterine rupture, or other surgical emergencies.',
      immediateActions: [
        'Lie still; do not eat or drink if severe pain (in case surgery is needed).',
        'Go to emergency department promptly.'
      ],
      trimesterNotes: {
        any: 'Consider immediate transfer to hospital if pain is severe and continuous.'
      },
      action: 'Go to hospital immediately.'
    },
    {
      id: 'fever',
      icon: '🌡️',
      title: 'High fever (≥38°C / 100.4°F)',
      severity: 'urgent',
      description: 'Fever may signal infection that can affect both mother and fetus; needs prompt evaluation and treatment.',
      immediateActions: [
        'Take paracetamol (acetaminophen) if not contraindicated and follow local dosing guidance.',
        'Seek care the same day for assessment and testing.'
      ],
      trimesterNotes: {
        any: 'Infections in pregnancy can be more serious — antibiotic/antiviral therapy may be needed.'
      },
      action: 'Visit a health center same day.'
    },
    {
      id: 'reduced-movement',
      icon: '👶',
      title: 'Reduced fetal movements',
      severity: 'urgent',
      description: 'Noticeably fewer or no movements compared with usual pattern over 12 hours is concerning after 28 weeks.',
      immediateActions: [
        'Lie on your left side and try to count movements for one hour.',
        'If movements remain reduced, go to facility for a fetal wellbeing check (CTG / ultrasound).'
      ],
      trimesterNotes: {
        late: 'Usually monitored after 28 weeks; immediate assessment if pattern changes.'
      },
      action: 'Go to health facility right away for fetal assessment.'
    },
    {
      id: 'vomiting',
      icon: '🤢',
      title: 'Persistent vomiting or inability to keep fluids',
      severity: 'urgent',
      description: 'Prolonged vomiting can lead to dehydration and poor intake; needs rehydration and assessment.',
      immediateActions: [
        'Sip small amounts of oral rehydration solution (ORS) or clear fluids frequently.',
        'Seek care within 24 hours for IV fluids if unable to tolerate oral intake.'
      ],
      trimesterNotes: {
        early: 'Severe vomiting in early pregnancy (hyperemesis gravidarum) may require IV therapy.'
      },
      action: 'Seek care within 24 hours or sooner if dizziness/weakness.'
    },
    {
      id: 'seizure-faint',
      icon: '⚡',
      title: 'Convulsions, loss of consciousness, or fainting',
      severity: 'emergency',
      description: 'Seizures or fainting suggest a life-threatening event (e.g., eclampsia), immediate emergency care required.',
      immediateActions: [
        'If witness: protect head, clear airway but do not restrain movements.',
        'Call ambulance immediately; if trained, place patient in recovery position once convulsions stop.'
      ],
      trimesterNotes: {
        any: 'Often associated with severe preeclampsia; urgent stabilisation and delivery may be required.'
      },
      action: 'Call emergency services and go to hospital now.'
    }
  ];

  const printChecklist = () => window.print();

  return (
    <div className="danger-signs-page" role="region" aria-labelledby="danger-signs-heading">
      <header className="danger-signs-header">
        <div className="header-left">
          <button className="back-button" onClick={onBack} aria-label="Back to calculator">
            ← Back
          </button>
        </div>

        <div className="header-center">
          <h1 id="danger-signs-heading" className="danger-signs-title">Danger Signs During Pregnancy</h1>
          <p className="danger-signs-subtitle">
            Know the warning signs, what to do immediately, and when to call for help.
          </p>
        </div>

        <div className="header-right print-area">
          <button className="btn-small" onClick={printChecklist} aria-label="Print checklist">
            🖨️ Print Checklist
          </button>
        </div>
      </header>

      <section className="danger-alert-box" role="alert" aria-live="assertive">
        <div className="alert-icon">⚠️</div>
        <div className="alert-content">
          <h2 className="alert-title">If you experience ANY of these — act now</h2>
          <p className="alert-message">
            For life-threatening symptoms (severe bleeding, seizures, unresponsiveness) call emergency services or go to hospital immediately.
          </p>
        </div>
      </section>

      <section className="contacts-section" aria-label="Emergency contacts">
        <h3 className="section-subtitle">Emergency Contacts</h3>
        <div className="contacts-list">
          {emergencyContacts.map((c) => (
            <div key={c.id} className="contact-row">
              <div className="contact-info">
                <strong>{c.label}</strong>
                <div className="contact-note">{c.note}</div>
                <div className="contact-number">{c.number || <em>Not set</em>}</div>
              </div>
              <div className="contact-actions">
                {c.number ? (
                  <>
                    <a className="btn btn-call" href={`tel:${c.number}`} aria-label={`Call ${c.label}`}>
                      📞 Call
                    </a>
                    <button
                      type="button"
                      className="btn btn-copy"
                      onClick={() => copyToClipboard(c.number, c.id)}
                      aria-label={`Copy ${c.label} number`}
                    >
                      {copiedContactId === c.id ? '✅ Copied' : '📋 Copy'}
                    </button>
                  </>
                ) : (
                  <button className="btn btn-disabled" disabled>Set number in settings</button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <main className="danger-signs-container" aria-label="List of danger signs">
        {dangerSigns.map((sign) => {
          const isOpen = !!expanded[sign.id];
          const badgeClass = severityStyles[sign.severity] || severityStyles.watch;
          return (
            <article key={sign.id} className={`danger-sign-card ${isOpen ? 'open' : ''}`} aria-labelledby={`${sign.id}-title`}>
              <header className="card-header">
                <div className="left">
                  <div className="danger-sign-icon" aria-hidden>{sign.icon}</div>
                  <h3 id={`${sign.id}-title`} className="danger-sign-title">{sign.title}</h3>
                </div>

                <div className="right">
                  <span className={`severity-badge ${badgeClass}`}>
                    {sign.severity === 'emergency' ? 'Emergency' : sign.severity === 'urgent' ? 'Urgent' : 'Watch'}
                  </span>

                  <button
                    className="expand-button"
                    onClick={() => toggle(sign.id)}
                    aria-expanded={isOpen}
                    aria-controls={`${sign.id}-details`}
                  >
                    {isOpen ? 'Hide' : 'Details'}
                  </button>
                </div>
              </header>

              <div id={`${sign.id}-details`} className="card-body" hidden={!isOpen}>
                <p className="danger-sign-description">{sign.description}</p>

                <div className="immediate-actions">
                  <h4>Immediate actions</h4>
                  <ul>
                    {sign.immediateActions.map((a, i) => <li key={i}>{a}</li>)}
                  </ul>
                </div>

                {sign.trimesterNotes && (
                  <div className="trimester-notes">
                    <h4>Notes by timing</h4>
                    <ul>
                      {Object.entries(sign.trimesterNotes).map(([k, v]) => (
                        <li key={k}><strong>{k === 'early' ? 'Early pregnancy' : k === 'late' ? 'Late pregnancy' : 'Note'}:</strong> {v}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="what-to-do-box">
                  <h4>What to do</h4>
                  <p>{sign.action}</p>
                </div>
              </div>
            </article>
          );
        })}
      </main>

      <aside className="facility-checklist" aria-label="What to bring to facility">
        <h3>What to bring to the health facility</h3>
        <ul>
          <li>Identification (ID / clinic card)</li>
          <li>List of current medicines and allergies</li>
          <li>Any previous ultrasound or medical records</li>
          <li>A clean sanitary pad to help staff assess bleeding</li>
          <li>Phone and charged power bank</li>
          <li>Someone to accompany you for transport and support</li>
        </ul>

        <h4>Transport & safety</h4>
        <p>
          If symptoms are severe (heavy bleeding, fainting, seizures, severe pain), do not drive yourself. Call emergency services or ask someone to arrange transport.
        </p>
      </aside>

      <footer className="emergency-contact-reminder print-only">
        <p>
          <strong>Emergency reminder:</strong> If an emergency number is not set above, call your country's emergency line or go to the nearest hospital.
        </p>
      </footer>
    </div>
  );
}
