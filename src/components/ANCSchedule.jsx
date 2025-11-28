import React, { useEffect, useMemo, useState } from "react";
import "./ANCSchedule.css";

/**
 * ANCSchedule
 * Props:
 *   - ga: { weeks: number, days: number }   // optional; if absent, GA not known
 *   - onBack: () => void
 *   - facilityContacts: optional array of contact objects { id, label, number }
 */
export default function ANCSchedule({ ga, onBack, facilityContacts = [] }) {
  const STORAGE_KEY = "anc_schedule_progress_v1";

  // canonical WHO 8-contact schedule (enhanced)
  const ancContacts = useMemo(
    () => [
      {
        id: 1,
        week: 12,
        title: "Contact 1",
        weekRange: "≤ 12 weeks",
        whatHappens: [
          "Confirm pregnancy & accurate dating",
          "Medical & obstetric history",
          "Baseline labs: Hb, HIV, syphilis, blood group",
          "First physical exam (including BP)"
        ],
        whatMotherMustDo: [
          "Attend early (before 12 weeks)",
          "Bring ID/clinic card and any meds",
          "Start iron–folic acid (IFA) supplementation"
        ],
        whatToBring: ["ID / clinic card", "List of medicines/allergies", "Previous records"]
      },
      {
        id: 2,
        week: 20,
        title: "Contact 2",
        weekRange: "20 weeks",
        whatHappens: [
          "Blood pressure & urine protein check",
          "Fetal growth assessment & heartbeat",
          "Counseling on nutrition and danger signs"
        ],
        whatMotherMustDo: [
          "Continue IFA and nutrition advice",
          "Report any bleeding or reduced fetal movement",
          "Ask about screening results"
        ],
        whatToBring: ["Any ultrasound reports", "Questions for provider"]
      },
      {
        id: 3,
        week: 26,
        title: "Contact 3",
        weekRange: "26 weeks",
        whatHappens: [
          "Repeat anemia screening & treat as needed",
          "Fetal wellbeing check",
          "Update birth preparedness plan"
        ],
        whatMotherMustDo: [
          "Maintain balanced diet",
          "Attend even if feeling well",
          "Discuss mobility and work safety"
        ],
        whatToBring: ["List of symptoms to discuss"]
      },
      {
        id: 4,
        week: 30,
        title: "Contact 4",
        weekRange: "30 weeks",
        whatHappens: [
          "BP, weight & fetal growth assessment",
          "Counseling on signs of labor & referral plan"
        ],
        whatMotherMustDo: [
          "Start active birth preparedness",
          "Identify facility & transport",
          "Prepare essential items for delivery"
        ],
        whatToBring: ["Phone & charger", "Transport plan written down"]
      },
      {
        id: 5,
        week: 34,
        title: "Contact 5",
        weekRange: "34 weeks",
        whatHappens: [
          "Assess fetal position & wellbeing",
          "Screen for late complications (e.g., preeclampsia)"
        ],
        whatMotherMustDo: [
          "Finalize birth plan",
          "Limit heavy lifting & rest more",
          "Pack essential delivery items"
        ],
        whatToBring: ["Packed delivery bag checklist"]
      },
      {
        id: 6,
        week: 36,
        title: "Contact 6",
        weekRange: "36 weeks",
        whatHappens: [
          "Fetal movement & wellbeing assessment",
          "BP & urine check; counseling on labor signs"
        ],
        whatMotherMustDo: [
          "Monitor fetal movement daily",
          "Stay close to your chosen facility",
          "Report early labor or membrane rupture"
        ],
        whatToBring: ["Emergency contacts & transport info"]
      },
      {
        id: 7,
        week: 38,
        title: "Contact 7",
        weekRange: "38 weeks",
        whatHappens: [
          "Final fetal wellbeing check",
          "Confirm readiness for delivery"
        ],
        whatMotherMustDo: [
          "Be ready for delivery anytime",
          "Keep emergency phone numbers available"
        ],
        whatToBring: ["Clinic card & ID"]
      },
      {
        id: 8,
        week: 40,
        title: "Contact 8",
        weekRange: "40 weeks",
        whatHappens: [
          "Final assessment & decision on timing of delivery",
          "Plan for induction if going beyond due date"
        ],
        whatMotherMustDo: [
          "Go to facility if labor begins",
          "Do not delay beyond recommended date",
          "Follow provider instructions"
        ],
        whatToBring: ["Everything packed and ready"]
      }
    ],
    []
  );

  // local progress state (completed contacts + notes)
  const [progress, setProgress] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      return JSON.parse(raw);
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (err) {
      // ignore storage errors
    }
  }, [progress]);

  // Helpers
  const currentGAWeeks = ga && typeof ga.weeks === "number" ? ga.weeks : null;
  const currentGADays = ga && typeof ga.days === "number" ? ga.days : 0;

  // next upcoming visit (first contact where GA < contact.week)
  const nextUpcomingVisit = useMemo(() => {
    if (currentGAWeeks == null) return null;
    return ancContacts.find((c) => currentGAWeeks < c.week) || null;
  }, [currentGAWeeks, ancContacts]);

  const isUpcomingVisit = (contact) => nextUpcomingVisit && contact.id === nextUpcomingVisit.id;

  const markCompleted = (contactId, note = "") => {
    setProgress((prev) => {
      const copy = { ...prev };
      copy[contactId] = { completedAt: new Date().toISOString(), note };
      return copy;
    });
  };

  const unmarkCompleted = (contactId) => {
    setProgress((prev) => {
      const copy = { ...prev };
      delete copy[contactId];
      return copy;
    });
  };

  const clearProgress = () => {
    if (!window.confirm("Clear all saved ANC progress? This cannot be undone.")) return;
    setProgress({});
  };

  const completedCount = Object.keys(progress).length;
  const totalCount = ancContacts.length;
  const progressPct = Math.round((completedCount / totalCount) * 100);

  // Export JSON file (schedule + progress)
  const exportJSON = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      ga: ga || null,
      contacts: ancContacts,
      progress
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `anc_schedule_export_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const printSchedule = () => window.print();

  return (
    <div className="anc-schedule-page">
      <header className="anc-header">
        <div className="left">
          <button className="back-button" onClick={onBack} aria-label="Back to calculator">
            ← Back
          </button>
        </div>

        <div className="center">
          <h1 className="anc-title">ANC Schedule — WHO 8 Contacts</h1>
          <p className="anc-subtitle">Plan, track and prepare for each recommended ANC contact.</p>

          <div className="anc-meta">
            {currentGAWeeks != null ? (
              <div className="current-ga-badge" aria-live="polite">
                Current GA: <strong>{currentGAWeeks} wk{currentGAWeeks !== 1 ? "s" : ""}</strong>
                {currentGADays > 0 && <> + {currentGADays} day{currentGADays !== 1 ? "s" : ""}</>}
              </div>
            ) : (
              <div className="no-ga-badge">GA not provided — calculate GA first to highlight next visit</div>
            )}

            <div className="progress-row" aria-hidden={false}>
              <div className="progress-label">Completed contacts</div>
              <div className="progress-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={progressPct}>
                <div className="progress-fill" style={{ width: `${progressPct}%` }} />
              </div>
              <div className="progress-count">{completedCount}/{totalCount}</div>
            </div>
          </div>
        </div>

        <div className="right actions">
          <button className="btn btn-primary" onClick={printSchedule} title="Print checklist">🖨️ Print</button>
          <button className="btn" onClick={exportJSON} title="Export schedule & progress">⬇️ Export</button>
          <button className="btn btn-danger" onClick={clearProgress} title="Clear saved progress">🧹 Clear</button>
        </div>
      </header>

      <main className="anc-contacts-container" aria-live="polite">
        {ancContacts.map((contact) => {
          const completed = !!progress[contact.id];
          return (
            <details className={`anc-contact-card ${isUpcomingVisit(contact) ? "upcoming-visit" : ""}`} key={contact.id}>
              <summary className="contact-summary" id={`contact-summary-${contact.id}`}>
                <div className="summary-left">
                  <div className="contact-badge">
                    <div className="contact-week-small">Week</div>
                    <div className="contact-week-num">{contact.week}</div>
                  </div>

                  <div className="contact-headline">
                    <div className="contact-title">{contact.title}</div>
                    <div className="contact-range">{contact.weekRange}</div>
                  </div>
                </div>

                <div className="summary-right">
                  {isUpcomingVisit(contact) && <div className="upcoming-badge">Upcoming</div>}
                  {completed ? (
                    <div className="completed-pill">✓ Completed</div>
                  ) : (
                    <div className="pending-pill">Pending</div>
                  )}
                  <div className="chev" aria-hidden>▾</div>
                </div>
              </summary>

              <div className="card-body" id={`contact-detail-${contact.id}`}>
                <div className="two-col">
                  <section>
                    <h4>What happens</h4>
                    <ul>
                      {contact.whatHappens.map((h, i) => (
                        <li key={i}>{h}</li>
                      ))}
                    </ul>
                  </section>

                  <section>
                    <h4>What mother must do</h4>
                    <ul>
                      {contact.whatMotherMustDo.map((m, i) => (
                        <li key={i}>{m}</li>
                      ))}
                    </ul>
                  </section>
                </div>

                {contact.whatToBring && (
                  <div className="what-to-bring">
                    <h4>What to bring</h4>
                    <ul>
                      {contact.whatToBring.map((b, i) => <li key={i}>{b}</li>)}
                    </ul>
                  </div>
                )}

                <div className="contact-actions">
                  {!completed ? (
                    <button
                      className="btn btn-complete"
                      onClick={() => {
                        const note = window.prompt("Optional note for this contact (e.g. clinic, outcome):", "") || "";
                        markCompleted(contact.id, note.trim());
                      }}
                    >
                      Mark as attended ✓
                    </button>
                  ) : (
                    <button className="btn btn-undo" onClick={() => unmarkCompleted(contact.id)}>Undo</button>
                  )}

                  <button
                    className="btn btn-info"
                    onClick={() => {
                      if (facilityContacts.length > 0) {
                        const contact = facilityContacts[0];
                        if (contact.number) window.location.href = `tel:${contact.number}`;
                        else alert("No facility number provided.");
                      } else {
                        alert("No facility contacts available. Add them in props to enable quick call.");
                      }
                    }}
                  >
                    Call facility
                  </button>

                  <button
                    className="btn"
                    onClick={() => {
                      // quick note view if completed
                      if (progress[contact.id]?.note) {
                        alert(`Note for ${contact.title}:\n\n${progress[contact.id].note}`);
                      } else {
                        alert("No note saved for this contact.");
                      }
                    }}
                  >
                    View note
                  </button>
                </div>

                <div className="meta-row">
                  {progress[contact.id]?.completedAt && (
                    <div className="completed-meta">
                      Completed: {new Date(progress[contact.id].completedAt).toLocaleString()}
                    </div>
                  )}
                </div>
              </div>
            </details>
          );
        })}
      </main>

      <footer className="anc-footer">
        <div className="footer-left">
          <small>Use this ANC schedule as guidance. Always follow local clinical advice.</small>
        </div>
        <div className="footer-right">
          <button className="btn btn-plain" onClick={() => alert("Feature: add facility contacts in component props or settings.")}>
            Manage facility contacts
          </button>
        </div>
      </footer>
    </div>
  );
}
