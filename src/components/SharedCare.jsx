// src/components/SharedCare.jsx
import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import "./SharedCare.css";
import DangerCard from "./shared-care/DangerCard";
import VisitCard from "./shared-care/VisitCard";
import ImmunizationCard from "./shared-care/ImmunizationCard";
import DocNoteModal from "./shared-care/DocNoteModal";

const SharedCare = ({ ga, edd, onBack }) => {
  const [language, setLanguage] = useState("english"); // 'english' or 'amharic'
  const [viewMode, setViewMode] = useState("both"); // 'both', 'mother', 'clinician'
  const [motherName, setMotherName] = useState("");
  const [clinicianNotes, setClinicianNotes] = useState({});
  const [showDocModal, setShowDocModal] = useState(false);
  const [referralData, setReferralData] = useState({});

  // Emergency contact number (configurable)
  const EMERGENCY_PHONE = "911"; // TODO: Make this configurable via settings

  // Load data from localStorage on mount
  useEffect(() => {
    try {
      const savedName = localStorage.getItem("motherName");
      const savedNotes = localStorage.getItem("clinicianNotes");
      const savedReferral = localStorage.getItem("referralData");

      if (savedName) setMotherName(savedName);

      if (savedNotes) {
        try {
          setClinicianNotes(JSON.parse(savedNotes));
        } catch (e) {
          // ignore parse errors and continue with empty notes
          // console.error("Error parsing clinicianNotes:", e);
        }
      }

      if (savedReferral) {
        try {
          setReferralData(JSON.parse(savedReferral));
        } catch (e) {
          // ignore parse errors
        }
      }
    } catch (e) {
      // localStorage might be unavailable in some environments (privacy mode)
      // console.warn("localStorage unavailable:", e);
    }
  }, []);

  // Persist referralData when it changes
  useEffect(() => {
    try {
      localStorage.setItem("referralData", JSON.stringify(referralData || {}));
    } catch (e) {
      // ignore
    }
  }, [referralData]);

  // Save mother name to localStorage
  const handleNameChange = (e) => {
    const name = e.target.value;
    setMotherName(name);
    try {
      localStorage.setItem("motherName", name);
    } catch (e) {
      // ignore
    }
  };

  // Save clinician notes to state + localStorage
  const saveClinicianNotes = (sectionId, notes) => {
    const updated = { ...clinicianNotes, [sectionId]: notes };
    setClinicianNotes(updated);
    try {
      localStorage.setItem("clinicianNotes", JSON.stringify(updated));
    } catch (e) {
      // ignore
    }
  };

  // Clear local data
  const clearLocalData = () => {
    if (
      window.confirm(
        "Are you sure you want to clear all saved data? This cannot be undone."
      )
    ) {
      try {
        localStorage.removeItem("motherName");
        localStorage.removeItem("clinicianNotes");
        localStorage.removeItem("visitRecords");
        localStorage.removeItem("referralData");
      } catch (e) {
        // ignore
      }

      setMotherName("");
      setClinicianNotes({});
      setReferralData({});
      alert("All local data has been cleared.");
    }
  };

  // Export to PDF (using browser print)
  const exportToPDF = () => {
    window.print();
  };

  // Generate visit summary JSON
  const generateVisitSummary = () => {
    const summary = {
      timestamp: new Date().toISOString(),
      motherName: motherName || "Guest",
      ga: ga ? `${ga.weeks} weeks${ga.days ? ` and ${ga.days} days` : ""}` : "Not calculated",
      edd: edd ? formatDate(edd) : "Not calculated",
      notes: clinicianNotes,
      referralData: referralData || {},
    };

    try {
      const blob = new Blob([JSON.stringify(summary, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `visit-summary-${Date.now()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      // revoke after short delay to ensure download was triggered
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      // fallback: show JSON in new tab
      const win = window.open();
      if (win) {
        win.document.write(`<pre>${JSON.stringify(summary, null, 2)}</pre>`);
        win.document.close();
      } else {
        alert("Unable to create download. Please copy the data manually.");
      }
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not calculated";
    const month = String(date.month).padStart(2, "0");
    const day = String(date.day).padStart(2, "0");
    return `${date.year}-${month}-${day}`;
  };

  const formatGA = () => {
    if (!ga) return "Not calculated";
    return `${ga.weeks} weeks${ga.days ? ` and ${ga.days} days` : ""}`;
  };

  return (
    <div className="shared-care-page">
      {/* Header */}
      <div className="shared-care-header">
        <button className="back-button" onClick={onBack} type="button">
          ← Back to Calculator
        </button>

        <div className="header-top">
          <h1 className="shared-care-title">Shared Care (Mother &amp; Clinician)</h1>

          <div className="header-controls" role="toolbar" aria-label="Language toggle">
            <button
              type="button"
              className={`lang-toggle ${language === "english" ? "active" : ""}`}
              onClick={() => setLanguage("english")}
            >
              English
            </button>

            <button
              type="button"
              className={`lang-toggle ${language === "amharic" ? "active" : ""}`}
              onClick={() => setLanguage("amharic")}
            >
              አማርኛ
            </button>
          </div>
        </div>
      </div>

      {/* Patient Info Bar */}
      <div className="patient-info-bar">
        <div className="patient-field">
          <label htmlFor="mother-name">Mother Name:</label>
          <input
            id="mother-name"
            type="text"
            value={motherName}
            onChange={handleNameChange}
            placeholder="Enter name or leave as Guest"
            className="patient-input"
          />
        </div>

        <div className="patient-field">
          <label>Gestational Age:</label>
          <span className="patient-value">{formatGA()}</span>
        </div>

        <div className="patient-field">
          <label>EDD:</label>
          <span className="patient-value">{formatDate(edd)}</span>
        </div>
      </div>

      {/* Danger Alert Banner */}
      <div className="danger-alert-banner" role="alert">
        <div className="alert-icon">⚠️</div>
        <div className="alert-text">
          <strong>If you experience ANY danger sign, seek immediate medical care.</strong>
          <button
            type="button"
            className="emergency-call-button"
            onClick={() => (window.location.href = `tel:${EMERGENCY_PHONE}`)}
            aria-label="Call emergency"
          >
            📞 Call Emergency
          </button>
        </div>
      </div>

      {/* View Mode Toggle (Mobile) */}
      <div className="view-mode-toggle mobile-only" role="tablist" aria-label="View mode">
        <button
          type="button"
          className={`view-btn ${viewMode === "both" ? "active" : ""}`}
          onClick={() => setViewMode("both")}
        >
          Both
        </button>
        <button
          type="button"
          className={`view-btn ${viewMode === "mother" ? "active" : ""}`}
          onClick={() => setViewMode("mother")}
        >
          Mother
        </button>
        <button
          type="button"
          className={`view-btn ${viewMode === "clinician" ? "active" : ""}`}
          onClick={() => setViewMode("clinician")}
        >
          Clinician
        </button>
      </div>

      {/* Main Content */}
      <div className="shared-care-content">
        {/* Section 1: Danger Signs */}
        <DangerCard language={language} viewMode={viewMode} emergencyPhone={EMERGENCY_PHONE} />

        {/* Section 2: ANC Visit */}
        <VisitCard
          language={language}
          viewMode={viewMode}
          ga={ga}
          onSaveNotes={(notes) => saveClinicianNotes("anc", notes)}
          savedNotes={clinicianNotes.anc}
        />

        {/* Section 3: Immunization */}
        <ImmunizationCard
          language={language}
          viewMode={viewMode}
          ga={ga}
          onSaveNotes={(notes) => saveClinicianNotes("immunization", notes)}
          savedNotes={clinicianNotes.immunization}
        />

        {/* Section 4: Medicines */}
        <div className="section-card">
          <div className="section-header">
            <h2 className="section-title">Medicines — Safe / Avoid</h2>
          </div>

          <div className="two-column-layout">
            <div className={`mother-column ${viewMode === "clinician" ? "hidden" : ""}`}>
              <div className="column-badge mother-badge">👩 Mother</div>
              <div className="column-content">
                <p>Only take medicines your healthcare provider prescribes.</p>
                <ul>
                  <li>Iron and folic acid (IFAS) are commonly prescribed and safe</li>
                  <li>
                    Paracetamol (acetaminophen) may be used for pain or fever — follow provider
                    instructions
                  </li>
                  <li>Avoid alcohol and khat during pregnancy</li>
                  <li>Always tell your provider about any medicines you are taking</li>
                </ul>
              </div>
            </div>

            <div className={`clinician-column ${viewMode === "mother" ? "hidden" : ""}`}>
              <div className="column-badge clinician-badge">👨‍⚕️ Clinician</div>
              <div className="column-content">
                <h4>Medication Safety Checklist:</h4>
                <ul>
                  <li>✓ Document all medications prescribed in patient chart</li>
                  <li>✓ Avoid ACE inhibitors and ARBs (teratogenic)</li>
                  <li>✓ Avoid tetracyclines (affects fetal bone/tooth development)</li>
                  <li>✓ Avoid NSAIDs after 20 weeks (risk of premature closure of ductus arteriosus)</li>
                  <li>✓ Prescribe IFAS per national guidelines</li>
                  <li>✓ Review patient's current medications at each visit</li>
                  <li>✓ Counsel on avoiding alcohol, tobacco, and khat</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Section 5: Visit Documentation & Referral */}
        <div className="section-card">
          <div className="section-header">
            <h2 className="section-title">Visit Documentation &amp; Referral</h2>
            <button type="button" className="action-button" onClick={() => setShowDocModal(true)}>
              📝 Generate Referral Note
            </button>
          </div>

          <div className="two-column-layout">
            <div className={`mother-column ${viewMode === "clinician" ? "hidden" : ""}`}>
              <div className="column-badge mother-badge">👩 Mother</div>
              <div className="column-content">
                <p>At each visit, your healthcare provider will record:</p>
                <ul>
                  <li>Blood pressure</li>
                  <li>Weight</li>
                  <li>Fundal height (belly size)</li>
                  <li>Fetal movements</li>
                  <li>Vaccines given</li>
                  <li>Any concerns or questions</li>
                </ul>
                <p>
                  <strong>Your consent:</strong> You have the right to understand what is being
                  recorded and why. Feel free to ask questions.
                </p>
              </div>
            </div>

            <div className={`clinician-column ${viewMode === "mother" ? "hidden" : ""}`}>
              <div className="column-badge clinician-badge">👨‍⚕️ Clinician</div>
              <div className="column-content">
                <h4>Triage &amp; Referral Checklist:</h4>
                <div className="checklist-box">
                  <label>
                    <input type="checkbox" /> BP measured and recorded
                  </label>
                  <label>
                    <input type="checkbox" /> Heart rate (HR) measured
                  </label>
                  <label>
                    <input type="checkbox" /> Weight recorded
                  </label>
                  <label>
                    <input type="checkbox" /> Fundal height measured
                  </label>
                  <label>
                    <input type="checkbox" /> Fetal heart rate auscultated
                  </label>
                  <label>
                    <input type="checkbox" /> Clinical impression documented
                  </label>
                </div>

                <h4>Referral Information:</h4>
                <div className="referral-fields">
                  <label>
                    Referral Reason:
                    <textarea
                      className="referral-textarea"
                      placeholder="Document reason for referral..."
                      value={referralData.reason || ""}
                      onChange={(e) => setReferralData({ ...(referralData || {}), reason: e.target.value })}
                    />
                  </label>

                  <label>
                    Receiving Facility:
                    <input
                      type="text"
                      className="referral-input"
                      placeholder="Facility name"
                      value={referralData.facility || ""}
                      onChange={(e) => setReferralData({ ...(referralData || {}), facility: e.target.value })}
                    />
                  </label>

                  <label>
                    Contact Information:
                    <input
                      type="text"
                      className="referral-input"
                      placeholder="Phone/Contact"
                      value={referralData.contact || ""}
                      onChange={(e) => setReferralData({ ...(referralData || {}), contact: e.target.value })}
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Section 6: AEFI & Emergency Flow */}
        <div className="section-card">
          <div className="section-header">
            <h2 className="section-title">AEFI &amp; Emergency Flow</h2>
          </div>

          <div className="two-column-layout">
            <div className={`mother-column ${viewMode === "clinician" ? "hidden" : ""}`}>
              <div className="column-badge mother-badge">👩 Mother</div>
              <div className="column-content">
                <p>
                  <strong>After vaccination:</strong> If you or your child experience a severe
                  reaction:
                </p>
                <ul>
                  <li>Go to the health facility immediately</li>
                  <li>Bring your vaccination card</li>
                  <li>Tell the provider about the reaction</li>
                  <li>Keep the vaccine card safe — it contains important information</li>
                </ul>
              </div>
            </div>

            <div className={`clinician-column ${viewMode === "mother" ? "hidden" : ""}`}>
              <div className="column-badge clinician-badge">👨‍⚕️ Clinician</div>
              <div className="column-content">
                <h4>AEFI Reporting Steps:</h4>
                <ol>
                  <li>Provide immediate care to patient</li>
                  <li>Document: Vaccine name, batch number, expiry date, route, site, lot number</li>
                  <li>Preserve vaccine vial and cold-chain logs</li>
                  <li>Complete AEFI form within 24 hours</li>
                  <li>Report to district health office and EPI manager</li>
                  <li>If severe: Refer to higher-level facility immediately</li>
                </ol>

                <button
                  type="button"
                  className="action-button"
                  onClick={() => {
                    alert(
                      "AEFI form download would be implemented here. Please use your facility's standard AEFI reporting form."
                    );
                  }}
                >
                  📄 Download AEFI Form Template
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Section 7: Helpful Tools */}
        <div className="section-card">
          <div className="section-header">
            <h2 className="section-title">Helpful Tools</h2>
          </div>

          <div className="tools-grid">
            <button type="button" className="tool-card" onClick={() => alert("Kick counter feature coming soon")}>
              👶 Kick Counter
            </button>
            <button
              type="button"
              className="tool-card"
              onClick={() => alert("Contraction timer feature coming soon")}
            >
              ⏱️ Contraction Timer
            </button>
            <button type="button" className="tool-card" onClick={() => window.print()}>
              📊 Fundal Height Chart
            </button>
            <button type="button" className="tool-card" onClick={() => alert("Calendar converter coming soon")}>
              📅 LMP ↔ Ethiopian Calendar
            </button>
            <button type="button" className="tool-card" onClick={() => window.print()}>
              🎴 Printable Maternal Card
            </button>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="action-buttons-bar">
        <button type="button" className="action-button primary" onClick={exportToPDF}>
          📄 Export to PDF
        </button>
        <button type="button" className="action-button" onClick={generateVisitSummary}>
          💾 Save Visit Summary (JSON)
        </button>
        <button type="button" className="action-button" onClick={() => window.print()}>
          🖨️ Print
        </button>
        <button type="button" className="action-button danger" onClick={clearLocalData}>
          🗑️ Clear Local Data
        </button>
      </div>

      {/* Safety Disclaimer */}
      <div className="safety-disclaimer">
        <p>
          <strong>Safety Disclaimer:</strong> This tool is for informational support only. Always
          follow facility protocols and national MOH guidance. Consult with qualified healthcare
          providers for medical decisions.
        </p>
      </div>

      {/* Documentation Modal */}
      {showDocModal && (
        <DocNoteModal
          motherName={motherName || "Guest"}
          ga={ga}
          edd={edd}
          referralData={referralData}
          onClose={() => setShowDocModal(false)}
          onSave={(data) => {
            setReferralData(data || {});
            setShowDocModal(false);
          }}
        />
      )}
    </div>
  );
};

SharedCare.propTypes = {
  ga: PropTypes.object,
  edd: PropTypes.object,
  onBack: PropTypes.func.isRequired,
};

export default SharedCare;
