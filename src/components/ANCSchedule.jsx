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

  // canonical WHO 8-contact schedule (enhanced & more specific)
  const ancContacts = useMemo(
    () => [
      {
        id: 1,
        week: 12,
        title: "Contact 1 — Early ANC (Booking visit)",
        weekRange: "≤ 12 weeks",
        whatHappens: [
          "Confirm pregnancy and obtain accurate gestational age (LMP + dating ultrasound if available)",
          "Full medical, obstetric, family and social history (including previous CS, complications)",
          "Baseline physical exam: weight, height, BMI, blood pressure, general exam",
          "Baseline laboratory tests: Hb/complete blood count, HIV test, syphilis serology (RPR/TPHA), blood group & Rhesus",
          "Urinalysis (dipstick) for protein & infection; urine culture if indicated",
          "Assess for malaria, TB, hepatitis B (if local guidelines indicate)",
          "Counselling on early pregnancy nutrition (folic acid), smoking/alcohol avoidance, and danger signs",
          "Issue or start routine supplements: iron–folic acid (IFA), folate especially in first trimester"
        ],
        whatMotherMustDo: [
          "Attend as soon as pregnancy is suspected or before 12 weeks if possible",
          "Bring ID/clinic card, any existing medical records, and list of medications",
          "Bring partner/family if needing support or consent for tests (if recommended locally)",
          "Start taking prescribed IFA/folic acid daily and follow nutrition advice",
          "Note and report any bleeding, severe abdominal pain or fever immediately"
        ],
        whatToBring: [
          "National ID / clinic card",
          "Any prior medical or obstetric records",
          "List of current medications and allergies",
          "Questions to ask provider (e.g., screening tests, vaccination plan)"
        ]
      },
      {
        id: 2,
        week: 20,
        title: "Contact 2 — Mid 2nd Trimester",
        weekRange: "20 weeks",
        whatHappens: [
          "Measure blood pressure, weight and fundal height",
          "Fetal growth assessment; auscultate fetal heartbeat",
          "Urine dipstick for protein and signs of infection",
          "Repeat/confirm any baseline lab results or follow-up on abnormal results",
          "Ultrasound if not done earlier or to check anatomy/growth (if available)",
          "Counsel on danger signs, fetal movement monitoring, and nutrition"
        ],
        whatMotherMustDo: [
          "Continue IFA and balanced diet with iron-rich foods",
          "Monitor fetal movements from 20 weeks and report decreased movements",
          "Discuss test results and ask about any follow-up appointments needed",
          "Avoid heavy physical work and know emergency transport options"
        ],
        whatToBring: ["Any ultrasound reports, prior lab results, and a list of symptoms/questions"]
      },
      {
        id: 3,
        week: 26,
        title: "Contact 3 — Late 2nd / early 3rd Trimester",
        weekRange: "24–28 weeks",
        whatHappens: [
          "Repeat Hb to screen for anemia; start/titrate iron therapy if required",
          "Screen for gestational diabetes mellitus (GDM) as per local protocol (usually 24–28 weeks)",
          "Assess fetal growth & wellbeing; BP check for hypertensive disorders",
          "Update or make a birth preparedness and complication readiness plan",
          "Counselling on breastfeeding, birth location and cord care education"
        ],
        whatMotherMustDo: [
          "Attend screening tests (GDM and Hb) even if feeling well",
          "Discuss and update birth preparedness plan with family",
          "Follow dietary advice for anemia and GDM if diagnosed",
          "Plan or confirm transport and finances for delivery"
        ],
        whatToBring: ["Previous test results, birth plan notes, list of medications"]
      },
      {
        id: 4,
        week: 30,
        title: "Contact 4 — Early 3rd Trimester",
        weekRange: "30 weeks",
        whatHappens: [
          "BP, weight, fundal height & fetal position assessment",
          "Urine dipstick and repeat screening for protein if indicated",
          "Assess for symptoms/signs of pre-eclampsia and other complications",
          "Provide counselling on labour signs, when to present to facility, and emergency contact details",
          "Offer tetanus immunization if national schedule requires and not already completed"
        ],
        whatMotherMustDo: [
          "Start actively preparing bag for delivery and confirm facility choice",
          "Ensure transport arrangements and emergency contact list are ready",
          "Reduce strenuous activity and observe fetal movements daily",
          "Discuss pain relief, preferred birth companion and consent preferences with provider"
        ],
        whatToBring: ["Transport plan, phone and charger, list of emergency contacts, clinic card"]
      },
      {
        id: 5,
        week: 34,
        title: "Contact 5 — Late 3rd Trimester (security & readiness)",
        weekRange: "34 weeks",
        whatHappens: [
          "Assess fetal position (presentation) and wellbeing",
          "BP and urine checks repeated to screen for late-onset pre-eclampsia",
          "Screen for signs of infection and assess fetal growth again",
          "Review and finalize birth preparedness plan and newborn care counseling"
        ],
        whatMotherMustDo: [
          "Finalise plans for childcare, transport & finances for delivery",
          "Limit heavy lifting, increase rest, and attend facility promptly if any concerns",
          "Pack delivery bag (mother and baby essentials) and keep documents ready"
        ],
        whatToBring: ["Packed delivery bag checklist, clinic card, ID"]
      },
      {
        id: 6,
        week: 36,
        title: "Contact 6 — Near-term check",
        weekRange: "36 weeks",
        whatHappens: [
          "Assess fetal wellbeing, presentation and fetal heart rate",
          "BP & urine testing for pre-eclampsia; palpation to confirm position",
          "Counselling about signs of labour, rupture of membranes, and timing to present",
          "Confirm readiness for facility delivery and reinforce danger signs"
        ],
        whatMotherMustDo: [
          "Monitor fetal movement daily and contact facility if reduced movement",
          "Stay near your chosen health facility if possible",
          "Ensure phone is charged and transport arrangements are available"
        ],
        whatToBring: ["Emergency contacts, transport details, packed bag"]
      },
      {
        id: 7,
        week: 38,
        title: "Contact 7 — Term visit",
        weekRange: "38 weeks",
        whatHappens: [
          "Final fetal wellbeing check and confirm readiness for labour",
          "Re-check BP, urine and review any outstanding issues",
          "Discuss labour onset, induction criteria and post-term plan if required"
        ],
        whatMotherMustDo: [
          "Be ready to travel to facility at first signs of labour",
          "Keep clinic card and ID handy and inform birth companion of plan",
          "Report any bleeding, severe pain or rupture of membranes immediately"
        ],
        whatToBring: ["Clinic card, ID, delivery bag, transport money"]
      },
      {
        id: 8,
        week: 40,
        title: "Contact 8 — Delivery planning / Post-term decision",
        weekRange: "40 weeks (or earlier if labour signs)",
        whatHappens: [
          "Final assessment and shared decision-making on timing of delivery vs. induction if beyond due date",
          "Assess maternal and fetal status; consider referral for obstetric interventions if indicated",
          "Counsel on immediate newborn care, breastfeeding initiation, and postpartum follow-up schedule"
        ],
        whatMotherMustDo: [
          "Present to facility promptly if labour begins or if membranes rupture",
          "Follow provider advice regarding induction or continued monitoring if post-term",
          "Plan for immediate postpartum care (mother and newborn) and arrange follow-up visit"
        ],
        whatToBring: ["Everything packed and ready: ID, clinic card, delivery bag, phone & charger"]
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
