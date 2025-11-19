import React from 'react';
import './ANCSchedule.css';

const ANCSchedule = ({ ga, onBack }) => {
  // ANC contacts data
  const ancContacts = [
    {
      id: 1,
      week: 12,
      title: 'Contact 1',
      weekRange: '≤12 weeks',
      whatHappens: [
        'Confirm pregnancy',
        'Medical and obstetric history',
        'Baseline lab tests',
        'First physical exam'
      ],
      whatMotherMustDo: [
        'Attend early (before 12 weeks)',
        'Bring health card',
        'Start iron–folic acid'
      ]
    },
    {
      id: 2,
      week: 20,
      title: 'Contact 2',
      weekRange: '20 weeks',
      whatHappens: [
        'Blood pressure check',
        'Fetal growth assessment',
        'Counseling on nutrition'
      ],
      whatMotherMustDo: [
        'Continue iron–folic acid',
        'Report any danger signs',
        'Ask questions about fetal development'
      ]
    },
    {
      id: 3,
      week: 26,
      title: 'Contact 3',
      weekRange: '26 weeks',
      whatHappens: [
        'Repeat lab tests if needed',
        'Screening for anemia',
        'Fetal heartbeat check'
      ],
      whatMotherMustDo: [
        'Maintain good diet',
        'Attend even if she feels healthy',
        'Discuss any discomfort'
      ]
    },
    {
      id: 4,
      week: 30,
      title: 'Contact 4',
      weekRange: '30 weeks',
      whatHappens: [
        'BP check',
        'Weight and fetal growth assessment',
        'Counseling on birth preparedness'
      ],
      whatMotherMustDo: [
        'Start preparing for delivery',
        'Identify birth facility and transport',
        'Review danger signs'
      ]
    },
    {
      id: 5,
      week: 34,
      title: 'Contact 5',
      weekRange: '34 weeks',
      whatHappens: [
        'Determine fetal position',
        'Screen for complications',
        'Review birth plan'
      ],
      whatMotherMustDo: [
        'Finalize birth plan',
        'Pack essential delivery items',
        'Avoid heavy physical work'
      ]
    },
    {
      id: 6,
      week: 36,
      title: 'Contact 6',
      weekRange: '36 weeks',
      whatHappens: [
        'Fetal movement assessment',
        'Blood pressure and urine check',
        'Counseling about labor signs'
      ],
      whatMotherMustDo: [
        'Monitor fetal movement daily',
        'Stay close to health facility',
        'Report immediately if labor starts early'
      ]
    },
    {
      id: 7,
      week: 38,
      title: 'Contact 7',
      weekRange: '38 weeks',
      whatHappens: [
        'Check fetal wellbeing',
        'Confirm birth preparedness'
      ],
      whatMotherMustDo: [
        'Be ready for delivery anytime',
        'Keep emergency contacts available',
        'Rest and hydrate well'
      ]
    },
    {
      id: 8,
      week: 40,
      title: 'Contact 8',
      weekRange: '40 weeks',
      whatHappens: [
        'Final fetal assessment',
        'Decide on timing of delivery'
      ],
      whatMotherMustDo: [
        'Go to facility if labor begins',
        'Do not wait beyond expected due date',
        'Follow advice for safe delivery'
      ]
    }
  ];

  // Get current GA in weeks (if available)
  const currentGAWeeks = ga ? ga.weeks : null;

  // Find the next upcoming ANC visit
  const getNextUpcomingVisit = () => {
    if (!currentGAWeeks) return null;
    
    // Find the first contact that hasn't been reached yet
    return ancContacts.find(contact => currentGAWeeks < contact.week) || null;
  };

  const nextUpcomingVisit = getNextUpcomingVisit();

  // Check if a contact is the upcoming visit
  const isUpcomingVisit = (contact) => {
    return nextUpcomingVisit && contact.id === nextUpcomingVisit.id;
  };

  return (
    <div className="anc-schedule-page">
      <div className="anc-header">
        <button className="back-button" onClick={onBack}>
          ← Back to Calculator
        </button>
        <h1 className="anc-title">ANC Schedule (WHO 8 Contacts)</h1>
        <p className="anc-subtitle">
          Recommended antenatal care schedule based on WHO guidelines
        </p>
        {currentGAWeeks !== null && (
          <div className="current-ga-badge">
            Your Current GA: {currentGAWeeks} {currentGAWeeks === 1 ? 'week' : 'weeks'}
            {ga && ga.days > 0 && ` and ${ga.days} ${ga.days === 1 ? 'day' : 'days'}`}
          </div>
        )}
      </div>

      <div className="anc-contacts-container">
        {ancContacts.map((contact) => (
          <div
            key={contact.id}
            className={`anc-contact-card ${isUpcomingVisit(contact) ? 'upcoming-visit' : ''}`}
          >
            {isUpcomingVisit(contact) && (
              <div className="upcoming-badge">Upcoming Visit</div>
            )}
            <div className="contact-header">
              <h2 className="contact-title">{contact.title}</h2>
              <div className="contact-week">
                Week {contact.weekRange}
              </div>
            </div>

            <div className="contact-content">
              <div className="what-happens-section">
                <h3 className="section-title">What happens:</h3>
                <ul className="section-list">
                  {contact.whatHappens.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="what-mother-must-do-section">
                <h3 className="section-title">What mother must do:</h3>
                <ul className="section-list">
                  {contact.whatMotherMustDo.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ))}
      </div>

      {currentGAWeeks === null && (
        <div className="no-ga-message">
          <p>Calculate your Gestational Age (GA) first to see your next upcoming ANC visit highlighted.</p>
        </div>
      )}
    </div>
  );
};

export default ANCSchedule;

