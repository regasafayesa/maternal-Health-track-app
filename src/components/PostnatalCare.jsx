// PostnatalCare.jsx
// Single-file React component (JavaScript) implementing a Postnatal Care (PNC) module.
// - Keeps logic and small subcomponents in one file for easy reuse.
// - Persists progress & appointments to localStorage.
// - Exports a JSON summary and allows reset.
// Note: styling is intentionally left to a separate CSS file (you said you'll provide CSS next).

import React, { useState, useEffect, useCallback } from "react";
import "../styles/PostnatalCare.css"; // keep this import; you'll provide CSS later

/* ---------------------------
   Static (unchanging) data
   --------------------------- */
const INITIAL_DATA = {
  visits: [
    { id: "pnc1", title: "PNC Visit 1", timeframe: "Within 24 hours after birth" },
    { id: "pnc2", title: "PNC Visit 2", timeframe: "Day 3" },
    { id: "pnc3", title: "PNC Visit 3", timeframe: "Day 7–14" },
    { id: "pnc4", title: "PNC Visit 4", timeframe: "6 weeks postpartum" },
  ],
  motherChecks: [
    "Postpartum bleeding (PPH)",
    "Blood pressure (preeclampsia/eclampsia)",
    "Uterine involution",
    "Signs of infection (uterine, wound, fever)",
    "Pain assessment",
    "Breast problems (engorgement, mastitis)",
    "Mental health (postpartum depression screening)",
    "Nutrition status",
  ],
  counselling: [
    "Exclusive breastfeeding",
    "Danger signs for mother & newborn",
    "Family planning options",
    "Hygiene, wound care",
    "Nutrition",
    "When to return to facility",
  ],
  services: [
    "Iron–folate supplementation",
    "Vitamin A (postpartum)",
    "Family planning initiation",
    "Treatment of infections",
    "Support for breastfeeding",
    "HIV / ART follow-up if applicable",
  ],
};

const STORAGE_KEYS = {
  PROGRESS: "pnc_progress",
  APPOINTMENTS: "pnc_appointments",
};

/* ---------------------------
   Small helpers
   --------------------------- */
const safeParse = (raw, fallback = {}) => {
  try {
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const formatSavedDate = (iso) => {
  if (!iso) return "";
  try {
    // display a localized friendly string, but do not alter the stored ISO value
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString();
  } catch {
    return iso;
  }
};

/* ---------------------------
   Main component
   --------------------------- */
export default function PostnatalCare() {
  // data is static — no need to be stateful, but kept as a const for clarity
  const data = INITIAL_DATA;

  // progress: { [visitId]: [itemString, ...] }
  const [progress, setProgress] = useState(() => {
    return safeParse(localStorage.getItem(STORAGE_KEYS.PROGRESS), {});
  });

  // appointments: { [visitId]: isoDatetimeString }
  const [appointments, setAppointments] = useState(() => {
    return safeParse(localStorage.getItem(STORAGE_KEYS.APPOINTMENTS), {});
  });

  // persist progress
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(progress));
    } catch {
      // fail silently — localStorage may be unavailable in some environments
    }
  }, [progress]);

  // persist appointments
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(appointments));
    } catch {
      // fail silently
    }
  }, [appointments]);

  /* Toggle an item in the checklist for a given visit */
  const toggleItem = useCallback((visitId, item) => {
    setProgress((prev) => {
      const list = Array.isArray(prev[visitId]) ? [...prev[visitId]] : [];
      const idx = list.indexOf(item);
      if (idx >= 0) list.splice(idx, 1);
      else list.push(item);
      return { ...prev, [visitId]: list };
    });
  }, []);

  /* Check whether an item is done for a visit */
  const isDone = useCallback(
    (visitId, item) => {
      const list = progress[visitId];
      return Array.isArray(list) && list.includes(item);
    },
    [progress]
  );

  /* Set an appointment datetime (iso string) for a visit */
  const setAppointment = useCallback((visitId, isoString) => {
    setAppointments((prev) => ({ ...prev, [visitId]: isoString }));
  }, []);

  /* Export PNC summary as JSON file */
  const exportJSON = useCallback(() => {
    const payload = {
      visits: data.visits,
      progress,
      appointments,
      exportedAt: new Date().toISOString(),
    };
    try {
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "pnc_summary.json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      // fallback: copy to clipboard (best-effort) or alert
      try {
        navigator.clipboard?.writeText(JSON.stringify(payload, null, 2));
        alert("Could not download file — JSON copied to clipboard instead.");
      } catch {
        alert("Failed to export JSON.");
      }
    }
  }, [data.visits, progress, appointments]);

  /* Reset saved progress & appointments with confirmation */
  const resetProgress = useCallback(() => {
    if (window.confirm("Reset all saved PNC progress? This cannot be undone.")) {
      setProgress({});
      setAppointments({});
    }
  }, []);

  /* ---------------------------
     Small presentational subcomponents (kept inside file)
     --------------------------- */
  function ChecklistGroup({ title, items, visitId }) {
    return (
      <div className="pnc-checklist-group">
        <div className="pnc-checklist-title">{title}</div>
        <div className="pnc-checklist-items">
          {items.map((item) => (
            <label
              key={item}
              className={`pnc-checklist-item ${isDone(visitId, item) ? "done" : ""}`}
            >
              <input
                type="checkbox"
                checked={isDone(visitId, item)}
                onChange={() => toggleItem(visitId, item)}
              />
              <span className="pnc-checklist-text">{item}</span>
            </label>
          ))}
        </div>
      </div>
    );
  }

  /* ---------------------------
     Render
     --------------------------- */
  return (
    <div className="pnc-root max-w-4xl mx-auto p-4">
      <header className="pnc-header mb-6">
        <h1 className="pnc-title text-2xl font-semibold">Postnatal Care — Mother (PNC)</h1>
        <p className="pnc-subtitle text-sm text-gray-600 mt-1">
          Quick PNC checklist and appointment manager.
        </p>
      </header>

      <section className="pnc-grid grid gap-6 md:grid-cols-2">
        {/* Visits / Checklist */}
        <div className="pnc-visits bg-white rounded-lg shadow p-4">
          <h2 className="font-medium mb-3">PNC Visit Schedule</h2>

          <ul className="pnc-visits-list space-y-3">
            {data.visits.map((v) => (
              <li key={v.id} className="pnc-visit border rounded p-3">
                <div className="pnc-visit-header flex justify-between items-start">
                  <div>
                    <div className="font-semibold">{v.title}</div>
                    <div className="text-sm text-gray-500">{v.timeframe}</div>
                  </div>

                  <div className="pnc-appointment text-right">
                    <div className="text-sm">Appointment</div>
                    <input
                      type="datetime-local"
                      value={appointments[v.id] || ""}
                      onChange={(e) => setAppointment(v.id, e.target.value)}
                      className="mt-1 border rounded px-2 py-1 text-sm"
                    />
                    {appointments[v.id] && (
                      <div className="text-xs text-gray-600 mt-1">
                        Saved: {formatSavedDate(appointments[v.id])}
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-3">
                  <ChecklistGroup title="Mother checks" items={data.motherChecks} visitId={v.id} />
                  <ChecklistGroup
                    title="Counselling topics"
                    items={data.counselling}
                    visitId={v.id}
                  />
                  <ChecklistGroup
                    title="Services provided / action items"
                    items={data.services}
                    visitId={v.id}
                  />
                </div>
              </li>
            ))}
          </ul>

          <div className="pnc-actions flex gap-2 mt-4">
            <button onClick={exportJSON} className="pnc-btn pnc-btn-primary px-3 py-2 rounded text-sm">
              Export PNC Summary (JSON)
            </button>

            <button onClick={resetProgress} className="pnc-btn pnc-btn-danger px-3 py-2 rounded text-sm">
              Reset Progress
            </button>
          </div>
        </div>

        {/* Quick reference / help */}
        <aside className="pnc-reference bg-white rounded-lg shadow p-4">
          <h2 className="font-medium mb-3">Counselling & Danger Signs</h2>

          <div>
            <h3 className="text-sm font-semibold">Counselling topics (quick)</h3>
            <ul className="list-disc list-inside text-sm text-gray-700 mt-2">
              {data.counselling.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>

          <div className="mt-4">
            <h3 className="text-sm font-semibold">Danger signs to educate mother</h3>
            <ul className="list-disc list-inside text-sm text-gray-700 mt-2">
              <li>Heavy or prolonged bleeding</li>
              <li>High fever or severe abdominal pain</li>
              <li>Fainting, difficulty breathing, or chest pain</li>
              <li>Severe headache, visual disturbance (possible preeclampsia)</li>
              <li>Signs of wound infection or foul-smelling vaginal discharge</li>
              <li>Depressive symptoms / inability to care for self or baby</li>
            </ul>
          </div>

          <div className="mt-4">
            <h3 className="text-sm font-semibold">Quick services checklist</h3>
            <ul className="list-disc list-inside text-sm text-gray-700 mt-2">
              {data.services.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>

          <div className="mt-4 text-xs text-gray-500">
            Note: This module contains the core PNC items required. Connect these data structures to your
            app store or APIs as needed. Progress is stored locally (localStorage).
          </div>
        </aside>
      </section>

      <footer className="pnc-footer mt-6 text-sm text-gray-600">
        <details className="bg-gray-50 p-3 rounded">
          <summary className="cursor-pointer">Developer: View static PNC JSON (click to expand)</summary>
          <pre className="mt-2 max-h-60 overflow-auto text-xs bg-white p-2 rounded border">
{JSON.stringify(
  {
    visits: data.visits,
    motherChecks: data.motherChecks,
    counselling: data.counselling,
    services: data.services,
  },
  null,
  2
)}
          </pre>
        </details>
      </footer>
    </div>
  );
}
