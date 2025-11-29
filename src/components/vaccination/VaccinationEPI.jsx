// VaccinationEPI.jsx
// React component (JavaScript) for Ethiopia EPI: schedule, per-vaccine details, monitoring, defaulter tracing.
// No CSS included. Persists to localStorage keys: 'epi_progress', 'epi_appointments', 'epi_growth'.
// Exports JSON summary and has helper functions for defaulter tracing & missed-vaccine tracking.

import React, { useState, useEffect } from "react";
import '../../styles/VaccinationEPI.css';

export default function VaccinationEPI() {
  // --- Static EPI data (Ethiopia) ---
  // Each vaccine item includes: id, name, diseasePrevented, doseNumber, ageDue (human-readable),
  // ageWeeks (approx numeric weeks for simple due-date calc), route, injectionSite, optional (bool), notes
  const vaccineSchedule = [
    // At Birth
    {
      id: "bcg_0",
      name: "BCG",
      diseasePrevented: "Tuberculosis (severe forms)",
      doseNumber: "At birth (single dose)",
      ageDue: "At birth (within 24 hours if possible)",
      ageDays: 0,
      route: "Intradermal",
      injectionSite: "Left upper arm (deltoid region)",
      optional: false,
      notes: "Only vaccine given intradermally; leave site exposed for scar check later.",
    },
    {
      id: "opv_0",
      name: "OPV 0 (Polio birth dose)",
      diseasePrevented: "Poliomyelitis",
      doseNumber: "OPV 0",
      ageDue: "At birth",
      ageDays: 0,
      route: "Oral",
      injectionSite: "Oral (drops)",
      optional: false,
      notes: "Oral administration (drops).",
    },
    {
      id: "hepb_0",
      name: "HepB 0 (Birth dose)",
      diseasePrevented: "Hepatitis B",
      doseNumber: "HepB 0",
      ageDue: "At birth (if part of local policy)",
      ageDays: 0,
      route: "Intramuscular (IM)",
      injectionSite: "Anterolateral thigh (infant)",
      optional: true,
      notes: "Included in some regions — mark optional if not in your site's program.",
    },

    // 6 weeks
    {
      id: "penta_1",
      name: "Pentavalent 1 (DPT-HepB-Hib)",
      diseasePrevented: "Diphtheria, Pertussis, Tetanus, Hepatitis B, Hib",
      doseNumber: "Dose 1",
      ageDue: "6 weeks",
      ageDays: 42,
      route: "Intramuscular (IM)",
      injectionSite: "Anterolateral thigh (infant)",
      optional: false,
      notes: "Give with other 6-week vaccines if available.",
    },
    {
      id: "pcv_1",
      name: "PCV 1 (Pneumococcal conjugate)",
      diseasePrevented: "Pneumococcal disease",
      doseNumber: "Dose 1",
      ageDue: "6 weeks",
      ageDays: 42,
      route: "Intramuscular (IM)",
      injectionSite: "Anterolateral thigh (infant)",
      optional: false,
      notes: "",
    },
    {
      id: "rota_1",
      name: "Rotavirus 1",
      diseasePrevented: "Severe rotavirus diarrhoea",
      doseNumber: "Dose 1",
      ageDue: "6 weeks",
      ageDays: 42,
      route: "Oral",
      injectionSite: "Oral (drops)",
      optional: false,
      notes: "Oral vaccine — check age limits for first dose per product.",
    },
    {
      id: "opv_1",
      name: "OPV 1",
      diseasePrevented: "Poliomyelitis",
      doseNumber: "Dose 1",
      ageDue: "6 weeks",
      ageDays: 42,
      route: "Oral",
      injectionSite: "Oral (drops)",
      optional: false,
      notes: "",
    },

    // 10 weeks
    {
      id: "penta_2",
      name: "Pentavalent 2",
      diseasePrevented: "Diphtheria, Pertussis, Tetanus, Hepatitis B, Hib",
      doseNumber: "Dose 2",
      ageDue: "10 weeks",
      ageDays: 70,
      route: "Intramuscular (IM)",
      injectionSite: "Anterolateral thigh",
      optional: false,
      notes: "",
    },
    {
      id: "pcv_2",
      name: "PCV 2",
      diseasePrevented: "Pneumococcal disease",
      doseNumber: "Dose 2",
      ageDue: "10 weeks",
      ageDays: 70,
      route: "Intramuscular (IM)",
      injectionSite: "Anterolateral thigh",
      optional: false,
      notes: "",
    },
    {
      id: "rota_2",
      name: "Rotavirus 2",
      diseasePrevented: "Severe rotavirus diarrhoea",
      doseNumber: "Dose 2",
      ageDue: "10 weeks",
      ageDays: 70,
      route: "Oral",
      injectionSite: "Oral (drops)",
      optional: false,
      notes: "",
    },
    {
      id: "opv_2",
      name: "OPV 2",
      diseasePrevented: "Poliomyelitis",
      doseNumber: "Dose 2",
      ageDue: "10 weeks",
      ageDays: 70,
      route: "Oral",
      injectionSite: "Oral (drops)",
      optional: false,
      notes: "",
    },

    // 14 weeks
    {
      id: "penta_3",
      name: "Pentavalent 3",
      diseasePrevented: "Diphtheria, Pertussis, Tetanus, Hepatitis B, Hib",
      doseNumber: "Dose 3",
      ageDue: "14 weeks",
      ageDays: 98,
      route: "Intramuscular (IM)",
      injectionSite: "Anterolateral thigh",
      optional: false,
      notes: "Complete primary series at 14 weeks.",
    },
    {
      id: "pcv_3",
      name: "PCV 3",
      diseasePrevented: "Pneumococcal disease",
      doseNumber: "Dose 3",
      ageDue: "14 weeks",
      ageDays: 98,
      route: "Intramuscular (IM)",
      injectionSite: "Anterolateral thigh",
      optional: false,
      notes: "",
    },
    {
      id: "opv_3",
      name: "OPV 3",
      diseasePrevented: "Poliomyelitis",
      doseNumber: "Dose 3",
      ageDue: "14 weeks",
      ageDays: 98,
      route: "Oral",
      injectionSite: "Oral (drops)",
      optional: false,
      notes: "",
    },
    {
      id: "ipv_1",
      name: "IPV (Inactivated Polio Vaccine)",
      diseasePrevented: "Poliomyelitis (inactivated)",
      doseNumber: "Dose 1",
      ageDue: "14 weeks",
      ageDays: 98,
      route: "Intramuscular (IM)",
      injectionSite: "Anterolateral thigh (infant)",
      optional: false,
      notes: "Part of routine schedule to support polio eradication activities.",
    },

    // 9 months
    {
      id: "measles_1",
      name: "Measles 1",
      diseasePrevented: "Measles",
      doseNumber: "Dose 1",
      ageDue: "9 months",
      ageDays: 9 * 30,
      route: "Subcutaneous (or IM per national product guidance)",
      injectionSite: "Upper arm (deltoid) or thigh for small infants",
      optional: false,
      notes: "Give measles and other 9-month vaccines together if available.",
    },
    {
      id: "yf_1",
      name: "Yellow Fever",
      diseasePrevented: "Yellow Fever (where applicable)",
      doseNumber: "Dose 1",
      ageDue: "9 months (where YF is part of EPI in the area)",
      ageDays: 9 * 30,
      route: "Subcutaneous (or IM depending on product)",
      injectionSite: "Upper arm (deltoid)",
      optional: true,
      notes: "Only given in areas where yellow fever vaccine is part of the routine program.",
    },

    // 15-18 months
    {
      id: "measles_2",
      name: "Measles 2 (second dose / MR if used)",
      diseasePrevented: "Measles (and Rubella if MR used)",
      doseNumber: "Dose 2",
      ageDue: "15–18 months",
      ageDays: (15 * 30),
      route: "Subcutaneous (or IM per product guidance)",
      injectionSite: "Upper arm (deltoid)",
      optional: false,
      notes: "Second measles dose — timing may be 15 or 18 months depending on local schedule.",
    },
  ];

  // --- Local storage / state ---
  const [progress, setProgress] = useState(() => {
    try {
      const raw = localStorage.getItem("epi_progress");
      return raw ? JSON.parse(raw) : {}; // { vaccineId: { given: true, date: 'ISO', facility: '', notes: '' } }
    } catch (e) {
      return {};
    }
  });

  const [appointments, setAppointments] = useState(() => {
    try {
      const raw = localStorage.getItem("epi_appointments");
      return raw ? JSON.parse(raw) : {}; // { vaccineId: 'ISO datetime' }
    } catch (e) {
      return {};
    }
  });

  const [missed, setMissed] = useState(() => {
    try {
      const raw = localStorage.getItem("epi_missed");
      return raw ? JSON.parse(raw) : {}; // { vaccineId: { reason: '', dateMarked: 'ISO' } }
    } catch (e) {
      return {};
    }
  });

  const [growth, setGrowth] = useState(() => {
    try {
      const raw = localStorage.getItem("epi_growth");
      return raw ? JSON.parse(raw) : []; // array of { date, ageMonths, weightKg, heightCm, muacCm, notes }
    } catch (e) {
      return [];
    }
  });

  // persist states
  useEffect(() => {
    localStorage.setItem("epi_progress", JSON.stringify(progress));
  }, [progress]);
  useEffect(() => {
    localStorage.setItem("epi_appointments", JSON.stringify(appointments));
  }, [appointments]);
  useEffect(() => {
    localStorage.setItem("epi_missed", JSON.stringify(missed));
  }, [missed]);
  useEffect(() => {
    localStorage.setItem("epi_growth", JSON.stringify(growth));
  }, [growth]);

  // --- Helper actions ---
  function markGiven(vaccineId, dateIso = new Date().toISOString(), meta = {}) {
    setProgress((p) => ({ ...p, [vaccineId]: { given: true, date: dateIso, ...meta } }));
    // if previously marked missed, remove missed flag
    setMissed((m) => {
      if (!m[vaccineId]) return m;
      const copy = { ...m };
      delete copy[vaccineId];
      return copy;
    });
  }

  function markMissed(vaccineId, reason = "") {
    setMissed((m) => ({ ...m, [vaccineId]: { reason, dateMarked: new Date().toISOString() } }));
    // clear appointment
    setAppointments((a) => {
      const copy = { ...a };
      delete copy[vaccineId];
      return copy;
    });
  }

  function setAppointment(vaccineId, iso) {
    setAppointments((a) => ({ ...a, [vaccineId]: iso }));
  }

  function addGrowthEntry(entry) {
    // entry: { date, ageMonths, weightKg, heightCm, muacCm, notes }
    setGrowth((g) => [...g, entry]);
  }

  function exportSummary() {
    const payload = {
      vaccineSchedule,
      progress,
      appointments,
      missed,
      growth,
      generatedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "epi_summary.json";
    a.click();
    URL.revokeObjectURL(url);
  }

function resetAll() {
  if (window.confirm("Reset all saved EPI progress, appointments, missed flags and growth entries?")) {
    setProgress({});
    setAppointments({});
    setMissed({});
    setGrowth([]);
  }
}

  // --- Monitoring utilities ---
  // Return list of vaccines that are due on or before given date and not given -> defaulters
  function getDueVaccinesAsOf(asOf = new Date()) {
    const due = [];
    const now = new Date(asOf);
    vaccineSchedule.forEach((v) => {
      // skip optional vaccines if desired? we'll include them but mark optional flag
      // compute due date relative to birth: for demo we assume child's birth stored somewhere;
      // here we require callers to interpret ageDays fields relative to child's DOB.
      // For simple defaulter tracing we detect vaccines with appointments set in past and not given
      const appt = appointments[v.id];
      if (appt) {
        const apptDate = new Date(appt);
        if (apptDate <= now && !(progress[v.id] && progress[v.id].given)) {
          due.push({ ...v, reason: "Appointment passed", appointment: appt });
        }
      } else {
        // no appointment — we can optionally flag vaccines whose nominal ageDays has passed
        // but without the child's DOB we cannot calculate; leave that to your app integrating child DOB.
      }
    });
    return due;
  }

  // Simple defaulter tracer based on appointment dates (appointments in the past and not given)
  function getDefaulters() {
    return getDueVaccinesAsOf(new Date());
  }

  // Simple utility to compute next upcoming vaccine (based on earliest appointment in future)
  function nextAppointment() {
    const entries = Object.entries(appointments)
      .map(([vid, iso]) => ({ vid, iso }))
      .filter((e) => new Date(e.iso) >= new Date() && !(progress[e.vid] && progress[e.vid].given))
      .sort((a, b) => new Date(a.iso) - new Date(b.iso));
    if (entries.length === 0) return null;
    const v = vaccineSchedule.find((s) => s.id === entries[0].vid);
    return { vaccine: v, appointment: entries[0].iso };
  }

  // --- Minimal UI (no CSS expected here) ---
  return (
    <div style={{ padding: 16 }}>
      <h2>Child Immunization (EPI — Ethiopia)</h2>
      <p style={{ color: "#555" }}>
        This module contains the national routine schedule, per-vaccine details (route & site), monitoring tools (missed tracking,
        defaulter tracing), growth & nutrition entries, Vitamin A & deworming scheduling reminders. Persisted to localStorage.
      </p>

      <section style={{ marginTop: 12 }}>
        <h3>Vaccine schedule</h3>
        <ul>
          {vaccineSchedule.map((v) => (
            <li key={v.id} style={{ marginBottom: 10, padding: 8, border: "1px solid #ddd" }}>
              <div style={{ fontWeight: 600 }}>{v.name} — {v.doseNumber} ({v.ageDue}) {v.optional ? " — OPTIONAL" : ""}</div>
              <div style={{ fontSize: 13, color: "#444" }}>{v.diseasePrevented}</div>
              <div style={{ fontSize: 13, color: "#333", marginTop: 6 }}>
                <strong>Route:</strong> {v.route} &nbsp;|&nbsp; <strong>Site:</strong> {v.injectionSite}
              </div>

              <div style={{ marginTop: 8 }}>
                <button onClick={() => markGiven(v.id)} style={{ marginRight: 8 }}>Mark Given (today)</button>
                <input
                  type="datetime-local"
                  value={appointments[v.id] || ""}
                  onChange={(e) => setAppointment(v.id, e.target.value)}
                  style={{ marginRight: 8 }}
                />
                <button onClick={() => setAppointment(v.id, "")} style={{ marginRight: 8 }}>Clear Appt</button>
                <button onClick={() => markMissed(v.id)}>Mark Missed</button>
              </div>

              <div style={{ marginTop: 6, fontSize: 13 }}>
                {progress[v.id] && progress[v.id].given ? (
                  <div>Given on: {progress[v.id].date} {progress[v.id].facility ? ` — ${progress[v.id].facility}` : ""}</div>
                ) : missed[v.id] ? (
                  <div style={{ color: "darkred" }}>Marked missed: {missed[v.id].reason || "—"} (at {missed[v.id].dateMarked})</div>
                ) : (
                  <div style={{ color: "#666" }}>Not given yet</div>
                )}
              </div>

              {v.notes && <div style={{ marginTop: 6, fontSize: 12, color: "#666" }}><em>Notes:</em> {v.notes}</div>}
            </li>
          ))}
        </ul>
      </section>

      <section style={{ marginTop: 12 }}>
        <h3>Growth & Nutrition</h3>
        <div>
          <button onClick={() => {
            const entry = {
              date: new Date().toISOString(),
              ageMonths: null,
              weightKg: null,
              heightCm: null,
              muacCm: null,
              notes: "New entry — fill in values",
            };
            addGrowthEntry(entry);
          }}>Add Quick Growth Entry</button>
        </div>

        <div style={{ marginTop: 8 }}>
          <strong>Vitamin A & Deworming (monitor)</strong>
          <ul>
            <li>Vitamin A: routine high-dose supplementation for children 6–59 months (every 6 months per national guidance).</li>
            <li>Deworming: generally provided from 12 months and repeated periodically (check national schedules and campaign dates).</li>
          </ul>
          <small style={{ color: "#666" }}>
            See national guidance for exact timing and delivery channels (routine vs campaign). These items are included for tracking and reminder purposes. 
          </small>
        </div>
      </section>

      <section style={{ marginTop: 12 }}>
        <h3>Monitoring & Defaulter Tracing</h3>
        <div>
          <button onClick={() => {
            const def = getDefaulters();
            if (def.length === 0) alert("No defaulters found (based on appointment dates).");
            else alert("Defaulters found: " + def.map(d => `${d.name} (${d.appointment || "no appt"})`).join(", "));
          }}>Run Defaulter Check (by appointments)</button>
        </div>

        <div style={{ marginTop: 8 }}>
          <strong>Next appointment:</strong>
          <div>{nextAppointment() ? `${nextAppointment().vaccine.name} at ${nextAppointment().appointment}` : "No upcoming appointments scheduled"}</div>
        </div>
      </section>

      <section style={{ marginTop: 12 }}>
        <button onClick={exportSummary} style={{ marginRight: 8 }}>Export EPI Summary (JSON)</button>
        <button onClick={resetAll} style={{ marginRight: 8 }}>Reset All</button>
      </section>

      <section style={{ marginTop: 16 }}>
        <details>
          <summary>Developer: raw vaccine JSON (click)</summary>
          <pre style={{ whiteSpace: "pre-wrap", maxHeight: 300, overflow: "auto" }}>{JSON.stringify(vaccineSchedule, null, 2)}</pre>
        </details>
      </section>
    </div>
  );
}
