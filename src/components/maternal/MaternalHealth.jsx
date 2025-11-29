import React, { useReducer, useEffect, useCallback, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { formatDate, formatGA } from '../../shared/utils';
import '../../styles/MaternalHealth.css';
import PrenatalCare from '../prenatal/PrenatalCare.jsx';

/* ---------- Constants ---------- */
const SYMPTOMS = [
  'Headache', 'Blurred vision', 'Swelling in hands/face', 'Abdominal pain',
  'Nausea/Vomiting', 'Decreased fetal movement', 'Vaginal bleeding',
  'Contractions', 'Fluid leakage', 'Dizziness', 'Fever', 'Other'
];

const initialVitals = {
  bloodPressure: { systolic: '', diastolic: '' },
  pulse: '',
  temperature: '',
  respiratoryRate: '',
  muac: '', // mid-upper arm circumference (cm)
  spo2: '', // oxygen saturation %
  weight: '',
  fundalHeight: '',
  fetalHeartRate: '',
  notes: '',
  lastMenstrualPeriod: '',
  urineTest: { protein: '', glucose: '', leukocytes: '' },
  symptoms: []
};

const MAX_VISITS = 50;

/* ---------- Reducer ---------- */
function reducer(state, action) {
  switch (action.type) {
    case 'SET_FIELD':
      return { ...state, vitals: { ...state.vitals, [action.field]: action.value } };
    case 'SET_BP':
      return { ...state, vitals: { ...state.vitals, bloodPressure: { ...state.vitals.bloodPressure, [action.key]: action.value } } };
    case 'SET_URINE':
      return { ...state, vitals: { ...state.vitals, urineTest: { ...state.vitals.urineTest, [action.key]: action.value } } };
    case 'TOGGLE_SYMPTOM': {
      const symptoms = state.vitals.symptoms.includes(action.symptom)
        ? state.vitals.symptoms.filter(s => s !== action.symptom)
        : [...state.vitals.symptoms, action.symptom];
      return { ...state, vitals: { ...state.vitals, symptoms } };
    }
    case 'RESET_FORM':
      return { ...state, vitals: initialVitals, editingId: null, autosaveDraft: null };
    case 'LOAD_VISITS':
      return { ...state, savedVisits: action.visits || [] };
    case 'SAVE_VISITS':
      return { ...state, savedVisits: action.visits };
    case 'SET_EDITING':
      return { ...state, vitals: action.vitals || initialVitals, editingId: action.id || null };
    case 'SET_AUTOSAVE_DRAFT':
      return { ...state, autosaveDraft: action.draft };
    case 'SET_TOAST':
      return { ...state, toast: action.toast };
    default:
      return state;
  }
}

/* ---------- Helper utilities ---------- */
const getBPCategory = (systolic, diastolic) => {
  if (!systolic || !diastolic) return '';
  const sys = Number(systolic);
  const dia = Number(diastolic);
  if (isNaN(sys) || isNaN(dia)) return '';
  if (sys >= 180 || dia >= 120) return 'Hypertensive crisis';
  if (sys >= 140 || dia >= 90) return 'High Blood Pressure (Stage 2)';
  if ((sys >= 130 && dia < 80) || (dia >= 80 && dia < 90)) return 'High Blood Pressure (Stage 1)';
  if (sys >= 120 && dia < 80) return 'Elevated';
  if (sys >= 90 || dia >= 60) return 'Normal';
  if (sys < 90 || dia < 60) return 'Low Blood Pressure';
  return '';
};

const getPulseCategory = (pulse) => {
  if (!pulse) return '';
  const p = Number(pulse);
  if (isNaN(p)) return '';
  if (p < 50) return 'Bradycardia';
  if (p > 110) return 'Tachycardia';
  return 'Normal';
};

const getTempCategory = (temp) => {
  if (!temp) return '';
  const t = Number(temp);
  if (isNaN(t)) return '';
  if (t >= 38) return 'Fever';
  if (t >= 37.5) return 'Low-grade fever';
  if (t < 36) return 'Hypothermia';
  return 'Normal';
};

const getRespCategory = (rr) => {
  if (!rr) return '';
  const r = Number(rr);
  if (isNaN(r)) return '';
  if (r > 24) return 'Tachypnea';
  if (r < 10) return 'Bradypnea';
  return 'Normal';
};

const getSpO2Category = (spo2) => {
  if (!spo2) return '';
  const s = Number(spo2);
  if (isNaN(s)) return '';
  if (s < 90) return 'Severe hypoxia';
  if (s < 95) return 'Low';
  return 'Normal';
};

const getMUACCategory = (muac) => {
  if (!muac) return '';
  const m = Number(muac);
  if (isNaN(m)) return '';
  if (m < 21) return 'Severe malnutrition';
  if (m < 23.5) return 'At risk (low MUAC)';
  return 'Normal';
};

const dangerousSymptoms = new Set(['Blurred vision', 'Swelling in hands/face', 'Vaginal bleeding', 'Decreased fetal movement', 'Fluid leakage']);

/* Export CSV helper */
function visitsToCSV(visits) {
  const headers = [
    'id','date','systolic','diastolic','pulse','temperature','respiratoryRate','spo2','muac',
    'weight','fundalHeight','fetalHeartRate','protein','glucose','leukocytes','symptoms','notes'
  ];
  const rows = visits.map(v => [
    v.id,
    new Date(v.date).toISOString(),
    (v.bloodPressure && v.bloodPressure.systolic) || '',
    (v.bloodPressure && v.bloodPressure.diastolic) || '',
    v.pulse || '',
    v.temperature || '',
    v.respiratoryRate || '',
    v.spo2 || '',
    v.muac || '',
    v.weight || '',
    v.fundalHeight || '',
    v.fetalHeartRate || '',
    v.urineTest?.protein || '',
    v.urineTest?.glucose || '',
    v.urineTest?.leukocytes || '',
    (v.symptoms || []).join('|'),
    (v.notes || '').replace(/\n/g, '\\n')
  ]);
  return [headers.join(','), ...rows.map(r => r.map(cell => `"${String(cell).replace(/"/g,'""')}"`).join(','))].join('\n');
}

/* ---------- Toast component (small) ---------- */
function Toast({ message, onClose }) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => onClose(), 3500);
    return () => clearTimeout(t);
  }, [message, onClose]);
  if (!message) return null;
  return (
    <div role="status" aria-live="polite" className="mh-toast">
      {message}
      <button aria-label="close toast" className="toast-close" onClick={onClose}>×</button>
    </div>
  );
}

/* ---------- Main component ---------- */
const MaternalHealth = ({ motherName, ga, edd }) => {
  const [state, dispatch] = useReducer(reducer, {
    vitals: initialVitals,
    savedVisits: [],
    editingId: null,
    autosaveDraft: null,
    toast: null
  });

  const [activeTab, setActiveTab] = useState('vitals');

  /* Load visits on mount */
  useEffect(() => {
    try {
      const saved = localStorage.getItem('maternalVisits');
      if (saved) {
        dispatch({ type: 'LOAD_VISITS', visits: JSON.parse(saved) });
      }
      // Load autosave draft
      const draft = localStorage.getItem('maternalVisitsDraft');
      if (draft) dispatch({ type: 'SET_AUTOSAVE_DRAFT', draft: JSON.parse(draft) });
    } catch (e) {
      console.error('Error loading saved visits:', e);
    }
  }, []);

  /* Autosave draft to localStorage (debounced) */
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        localStorage.setItem('maternalVisitsDraft', JSON.stringify(state.vitals));
      } catch (e) {
        console.error('Autosave failed', e);
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [state.vitals]);

  const showToast = useCallback((msg) => {
    dispatch({ type: 'SET_TOAST', toast: msg });
    setTimeout(() => dispatch({ type: 'SET_TOAST', toast: null }), 3500);
  }, []);

  const handleField = useCallback((f, v) => dispatch({ type: 'SET_FIELD', field: f, value: v }), []);
  const handleBP = useCallback((k, v) => dispatch({ type: 'SET_BP', key: k, value: v }), []);
  const handleUrine = useCallback((k, v) => dispatch({ type: 'SET_URINE', key: k, value: v }), []);
  const toggleSymptom = useCallback((s) => dispatch({ type: 'TOGGLE_SYMPTOM', symptom: s }), []);

  const validateVisit = useCallback((vitals) => {
    const errors = [];
    // Basic checks: weight and bp recommended
    if (!vitals.weight) errors.push('Weight is recommended');
    // pulse/temperature numeric checks
    if (vitals.pulse && isNaN(Number(vitals.pulse))) errors.push('Pulse invalid');
    if (vitals.temperature && isNaN(Number(vitals.temperature))) errors.push('Temperature invalid');
    return errors;
  }, []);

  /* Save visit (create or update) */
  const handleSubmit = useCallback((e) => {
    e && e.preventDefault();
    const vitals = state.vitals;
    const errors = validateVisit(vitals);
    if (errors.length) {
      showToast(`Validation: ${errors.join('; ')}`);
      // still allow saving if user confirms
    }

    // Red-flag checks
    const sys = Number(vitals.bloodPressure.systolic);
    const dia = Number(vitals.bloodPressure.diastolic);
    if ((sys && dia) && (sys >= 180 || dia >= 120)) {
      const ok = window.confirm('Hypertensive crisis thresholds detected. Save anyway?');
      if (!ok) return;
    }

    // temp high
    const temp = Number(vitals.temperature);
    if (vitals.temperature && temp >= 40) {
      if (!window.confirm('Very high temperature detected — save anyway?')) return;
    }

    const visit = {
      id: state.editingId || Date.now(),
      date: new Date().toISOString(),
      ...vitals
    };

    const existingIndex = state.savedVisits.findIndex(v => v.id === visit.id);
    let updated;
    if (existingIndex >= 0) {
      updated = [...state.savedVisits];
      updated[existingIndex] = visit;
    } else {
      updated = [visit, ...state.savedVisits].slice(0, MAX_VISITS);
    }

    try {
      localStorage.setItem('maternalVisits', JSON.stringify(updated));
      dispatch({ type: 'SAVE_VISITS', visits: updated });
      dispatch({ type: 'RESET_FORM' });
      localStorage.removeItem('maternalVisitsDraft');
      showToast('Visit saved');
    } catch (err) {
      console.error(err);
      showToast('Failed to save visit');
    }
  }, [state.vitals, state.savedVisits, state.editingId, validateVisit, showToast]);

  /* Edit a visit */
  const editVisit = useCallback((visit) => {
    dispatch({ type: 'SET_EDITING', id: visit.id, vitals: {
      bloodPressure: visit.bloodPressure || { systolic: '', diastolic: '' },
      pulse: visit.pulse || '',
      temperature: visit.temperature || '',
      respiratoryRate: visit.respiratoryRate || '',
      muac: visit.muac || '',
      spo2: visit.spo2 || '',
      weight: visit.weight || '',
      fundalHeight: visit.fundalHeight || '',
      fetalHeartRate: visit.fetalHeartRate || '',
      notes: visit.notes || '',
      lastMenstrualPeriod: visit.lastMenstrualPeriod || '',
      urineTest: visit.urineTest || { protein: '', glucose: '', leukocytes: '' },
      symptoms: visit.symptoms || []
    }});
    setActiveTab('vitals');
    showToast('Loaded visit for editing');
  }, [showToast]);

  const deleteVisit = useCallback((id) => {
    if (!window.confirm('Delete this visit?')) return;
    const updated = state.savedVisits.filter(v => v.id !== id);
    try {
      localStorage.setItem('maternalVisits', JSON.stringify(updated));
      dispatch({ type: 'SAVE_VISITS', visits: updated });
      showToast('Visit deleted');
    } catch (err) {
      console.error(err);
      showToast('Failed to delete visit');
    }
  }, [state.savedVisits, showToast]);

  const exportCSV = useCallback(() => {
    try {
      const csv = visitsToCSV(state.savedVisits);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `maternal_visits_${new Date().toISOString().slice(0,10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('CSV exported');
    } catch (e) {
      console.error(e);
      showToast('Export failed');
    }
  }, [state.savedVisits, showToast]);

  const exportJSON = useCallback(() => {
    try {
      const blob = new Blob([JSON.stringify(state.savedVisits, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `maternal_visits_${new Date().toISOString().slice(0,10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('JSON exported');
    } catch (e) {
      console.error(e);
      showToast('Export failed');
    }
  }, [state.savedVisits, showToast]);

  const importJSON = useCallback((file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const imported = JSON.parse(ev.target.result);
        if (!Array.isArray(imported)) throw new Error('Invalid file');
        const merged = [...imported, ...state.savedVisits].slice(0, MAX_VISITS);
        localStorage.setItem('maternalVisits', JSON.stringify(merged));
        dispatch({ type: 'SAVE_VISITS', visits: merged });
        showToast('Imported visits');
      } catch (err) {
        console.error(err);
        showToast('Import failed');
      }
    };
    reader.readAsText(file);
  }, [state.savedVisits, showToast]);

  /* Derived data */
  const bpCategory = useMemo(() => getBPCategory(state.vitals.bloodPressure.systolic, state.vitals.bloodPressure.diastolic), [state.vitals.bloodPressure]);
  const pulseCategory = useMemo(() => getPulseCategory(state.vitals.pulse), [state.vitals.pulse]);
  const tempCategory = useMemo(() => getTempCategory(state.vitals.temperature), [state.vitals.temperature]);
  const respCategory = useMemo(() => getRespCategory(state.vitals.respiratoryRate), [state.vitals.respiratoryRate]);
  const spo2Category = useMemo(() => getSpO2Category(state.vitals.spo2), [state.vitals.spo2]);
  const muacCategory = useMemo(() => getMUACCategory(state.vitals.muac), [state.vitals.muac]);

  const hasDangerSymptom = useMemo(() => state.vitals.symptoms.some(s => dangerousSymptoms.has(s)), [state.vitals.symptoms]);

  /* weight change relative to last visit */
  const lastVisit = state.savedVisits[0];
  const weightChange = useMemo(() => {
    if (!lastVisit) return null;
    const lastWeight = Number(lastVisit.weight || 0);
    const currWeight = Number(state.vitals.weight || 0);
    if (!lastWeight || !currWeight) return null;
    const diff = (currWeight - lastWeight);
    const sign = diff > 0 ? '+' : '';
    return `${sign}${diff.toFixed(1)} kg vs last`;
  }, [state.vitals.weight, lastVisit]);

  return (
    <div className="maternal-health" aria-live="polite">
      <div className="patient-header">
        <div className="patient-info">
          <h2>{motherName || 'Prenatal Care'}</h2>
          <div className="patient-details">
            <span>GA: {formatGA(ga)}</span>
            <span>EDD: {formatDate(edd)}</span>
            <span>Visit Date: {new Date().toLocaleDateString()}</span>
          </div>
        </div>

        <div className="header-actions" role="tablist" aria-label="Panels">
          <button 
            className={`tab-toggle ${activeTab === 'vitals' ? 'active' : ''}`}
            onClick={() => setActiveTab('vitals')}
            role="tab"
            aria-selected={activeTab === 'vitals'}
          >
            Vital Signs
          </button>
          <button 
            className={`tab-toggle ${activeTab === 'history' ? 'active' : ''}`}
            onClick={() => setActiveTab('history')}
            role="tab"
            aria-selected={activeTab === 'history'}
          >
            Visit History
          </button>
        </div>
      </div>

      {activeTab === 'vitals' ? (
        <form onSubmit={handleSubmit} className="vitals-form" aria-label="Maternal vitals form">
          <div className="form-section">
            <h3>Vital Signs</h3>
            <PrenatalCare />
            <div className="form-row">
              {/* Blood Pressure */}
              <div className="form-group">
                <label htmlFor="bp-systolic">Blood Pressure (mmHg)</label>
                <div className="bp-inputs">
                  <input
                    id="bp-systolic"
                    name="systolic"
                    type="number"
                    aria-label="Systolic blood pressure"
                    placeholder="Systolic"
                    value={state.vitals.bloodPressure.systolic}
                    onChange={(e) => handleBP('systolic', e.target.value)}
                    min="30"
                    max="300"
                  />
                  <span>/</span>
                  <input
                    id="bp-diastolic"
                    name="diastolic"
                    type="number"
                    aria-label="Diastolic blood pressure"
                    placeholder="Diastolic"
                    value={state.vitals.bloodPressure.diastolic}
                    onChange={(e) => handleBP('diastolic', e.target.value)}
                    min="20"
                    max="200"
                  />
                </div>
                {bpCategory && (
                  <div className={`bp-status ${bpCategory.includes('Hypertensive') || bpCategory.includes('High') ? 'danger' : bpCategory.includes('Low') ? 'warning' : 'ok'}`}>
                    {bpCategory}
                  </div>
                )}
              </div>

              {/* Pulse */}
              <div className="form-group">
                <label htmlFor="pulse">Pulse (bpm)</label>
                <input
                  id="pulse"
                  type="number"
                  value={state.vitals.pulse}
                  onChange={(e) => handleField('pulse', e.target.value)}
                  min="20"
                  max="220"
                />
                {pulseCategory && <div className={`vital-status ${pulseCategory === 'Normal' ? 'ok' : 'warning'}`}>{pulseCategory}</div>}
              </div>

              {/* Temperature */}
              <div className="form-group">
                <label htmlFor="temperature">Temperature (°C)</label>
                <input
                  id="temperature"
                  type="number"
                  step="0.1"
                  value={state.vitals.temperature}
                  onChange={(e) => handleField('temperature', e.target.value)}
                  min="30"
                  max="45"
                />
                {tempCategory && <div className={`vital-status ${tempCategory.includes('Fever') ? 'danger' : tempCategory === 'Normal' ? 'ok' : 'warning'}`}>{tempCategory}</div>}
              </div>

              {/* Respiratory Rate */}
              <div className="form-group">
                <label htmlFor="respiratoryRate">Respiratory Rate (breaths/min)</label>
                <input
                  id="respiratoryRate"
                  type="number"
                  value={state.vitals.respiratoryRate}
                  onChange={(e) => handleField('respiratoryRate', e.target.value)}
                  min="5"
                  max="60"
                />
                {respCategory && <div className={`vital-status ${respCategory === 'Normal' ? 'ok' : 'warning'}`}>{respCategory}</div>}
              </div>
            </div>

            <div className="form-row" style={{ marginTop: 12 }}>
              {/* SpO2 */}
              <div className="form-group">
                <label htmlFor="spo2">Oxygen Saturation (SpO₂ %)</label>
                <input
                  id="spo2"
                  type="number"
                  value={state.vitals.spo2}
                  onChange={(e) => handleField('spo2', e.target.value)}
                  min="50"
                  max="100"
                />
                {spo2Category && <div className={`vital-status ${spo2Category === 'Normal' ? 'ok' : 'danger'}`}>{spo2Category}</div>}
              </div>

              {/* MUAC */}
              <div className="form-group">
                <label htmlFor="muac">MUAC (cm)</label>
                <input
                  id="muac"
                  type="number"
                  step="0.1"
                  value={state.vitals.muac}
                  onChange={(e) => handleField('muac', e.target.value)}
                  min="10"
                  max="40"
                />
                {muacCategory && <div className={`vital-status ${muacCategory === 'Normal' ? 'ok' : 'warning'}`}>{muacCategory}</div>}
              </div>

              {/* Weight */}
              <div className="form-group">
                <label htmlFor="weight">Weight (kg)</label>
                <input
                  id="weight"
                  type="number"
                  step="0.1"
                  value={state.vitals.weight}
                  onChange={(e) => handleField('weight', e.target.value)}
                  min="20"
                  max="250"
                  aria-describedby="weight-change"
                />
                {weightChange && <div id="weight-change" className="muted">{weightChange}</div>}
              </div>

              {/* Fundal Height */}
              <div className="form-group">
                <label htmlFor="fundalHeight">Fundal Height (cm)</label>
                <input
                  id="fundalHeight"
                  type="number"
                  value={state.vitals.fundalHeight}
                  onChange={(e) => handleField('fundalHeight', e.target.value)}
                  min="0"
                  max="60"
                />
                {state.vitals.fundalHeight && ga && (
                  <div className={`height-status ${Math.abs(state.vitals.fundalHeight - (ga?.weeks || 0)) > 3 ? 'warning' : ''}`}>
                    {state.vitals.fundalHeight < (ga?.weeks || 0) - 3 ? 'Small for dates' :
                     state.vitals.fundalHeight > (ga?.weeks || 0) + 3 ? 'Large for dates' : 'Normal for dates'}
                  </div>
                )}
              </div>

              {/* Fetal Heart Rate */}
              <div className="form-group">
                <label htmlFor="fhr">Fetal Heart Rate (bpm)</label>
                <input
                  id="fhr"
                  type="number"
                  value={state.vitals.fetalHeartRate}
                  onChange={(e) => handleField('fetalHeartRate', e.target.value)}
                  min="60"
                  max="210"
                />
                {state.vitals.fetalHeartRate && (
                  <div className={`fhr-status ${state.vitals.fetalHeartRate < 110 || state.vitals.fetalHeartRate > 160 ? 'warning' : ''}`}>
                    {state.vitals.fetalHeartRate < 110 ? 'Bradycardia' :
                     state.vitals.fetalHeartRate > 160 ? 'Tachycardia' : 'Normal'}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3>Urine Test</h3>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="protein">Protein</label>
                <select id="protein" value={state.vitals.urineTest.protein} onChange={(e) => handleUrine('protein', e.target.value)}>
                  <option value="">Select</option>
                  <option value="negative">Negative</option>
                  <option value="trace">Trace</option>
                  <option value="1+">1+</option>
                  <option value="2+">2+</option>
                  <option value="3+">3+</option>
                  <option value="4+">4+</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="glucose">Glucose</label>
                <select id="glucose" value={state.vitals.urineTest.glucose} onChange={(e) => handleUrine('glucose', e.target.value)}>
                  <option value="">Select</option>
                  <option value="negative">Negative</option>
                  <option value="trace">Trace</option>
                  <option value="1+">1+</option>
                  <option value="2+">2+</option>
                  <option value="3+">3+</option>
                  <option value="4+">4+</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="leukocytes">Leukocytes</label>
                <select id="leukocytes" value={state.vitals.urineTest.leukocytes} onChange={(e) => handleUrine('leukocytes', e.target.value)}>
                  <option value="">Select</option>
                  <option value="negative">Negative</option>
                  <option value="trace">Trace</option>
                  <option value="1+">1+</option>
                  <option value="2+">2+</option>
                  <option value="3+">3+</option>
                </select>
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3>Symptoms</h3>
            <div className="symptoms-grid" role="group" aria-label="Symptoms">
              {SYMPTOMS.map(symptom => {
                const checked = state.vitals.symptoms.includes(symptom);
                return (
                  <label key={symptom} className={`symptom-checkbox ${dangerousSymptoms.has(symptom) ? 'danger-symptom' : ''}`}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleSymptom(symptom)}
                      aria-checked={checked}
                    />
                    <span className="checkmark" aria-hidden="true"></span>
                    {symptom}
                  </label>
                );
              })}
            </div>
            {hasDangerSymptom && <div className="alert">One or more dangerous symptoms selected — consider urgent referral.</div>}
          </div>

          <div className="form-section">
            <h3>Clinical Notes</h3>
            <textarea
              className="notes-input"
              placeholder="Enter clinical notes, findings, and recommendations..."
              value={state.vitals.notes}
              onChange={(e) => handleField('notes', e.target.value)}
              rows="4"
            />
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                if (window.confirm('Are you sure you want to clear the form?')) {
                  dispatch({ type: 'RESET_FORM' });
                }
              }}
            >
              Clear Form
            </button>

            <button type="submit" className="btn btn-primary" onClick={handleSubmit}>
              {state.editingId ? 'Update Visit' : 'Save Visit'}
            </button>

            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                // quick export of current vitals as JSON (one-visit)
                const blob = new Blob([JSON.stringify({ ...state.vitals, date: new Date().toISOString() }, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `maternal_visit_${new Date().toISOString()}.json`;
                document.body.appendChild(a);
                a.click();
                a.remove();
                URL.revokeObjectURL(url);
                showToast('Visited exported as JSON');
              }}
            >
              Export Current
            </button>
          </div>
        </form>
      ) : (
        <div className="visit-history" aria-live="polite">
          <h3>Previous Visits</h3>

          <div className="history-actions">
            <button className="btn" onClick={exportCSV}>Export CSV</button>
            <button className="btn" onClick={exportJSON}>Export JSON</button>
            <label className="btn file-label">
              Import JSON
              <input type="file" accept="application/json" style={{ display: 'none' }} onChange={(e) => importJSON(e.target.files?.[0])} />
            </label>
            <button className="btn btn-secondary" onClick={() => { localStorage.removeItem('maternalVisits'); dispatch({ type: 'SAVE_VISITS', visits: [] }); showToast('All visits cleared'); }}>
              Clear All
            </button>
          </div>

          {state.savedVisits.length === 0 ? (
            <div className="no-visits"><p>No previous visits found.</p></div>
          ) : (
            <div className="visits-list">
              {state.savedVisits.map((visit, i) => (
                <div key={visit.id} className="visit-card" role="article" aria-label={`Visit ${i + 1}`}>
                  <div className="visit-header">
                    <h4>Visit #{state.savedVisits.length - i}</h4>
                    <span className="visit-date">{new Date(visit.date).toLocaleString()}</span>
                  </div>

                  <div className="visit-details">
                    <div className="detail-group">
                      <span className="detail-label">Blood Pressure:</span>
                      <span className="detail-value">{visit.bloodPressure?.systolic || '--'}/{visit.bloodPressure?.diastolic || '--'} mmHg</span>
                    </div>

                    <div className="detail-group">
                      <span className="detail-label">Pulse:</span>
                      <span className="detail-value">{visit.pulse || '--'} bpm</span>
                    </div>

                    <div className="detail-group">
                      <span className="detail-label">Temperature:</span>
                      <span className="detail-value">{visit.temperature || '--'} °C</span>
                    </div>

                    <div className="detail-group">
                      <span className="detail-label">Respiratory Rate:</span>
                      <span className="detail-value">{visit.respiratoryRate || '--'} /min</span>
                    </div>

                    <div className="detail-group">
                      <span className="detail-label">SpO₂:</span>
                      <span className="detail-value">{visit.spo2 || '--'} %</span>
                    </div>

                    <div className="detail-group">
                      <span className="detail-label">MUAC:</span>
                      <span className="detail-value">{visit.muac || '--'} cm</span>
                    </div>

                    <div className="detail-group">
                      <span className="detail-label">Weight:</span>
                      <span className="detail-value">{visit.weight || '--'} kg</span>
                    </div>

                    <div className="detail-group">
                      <span className="detail-label">Fetal Heart Rate:</span>
                      <span className="detail-value">{visit.fetalHeartRate || '--'} bpm</span>
                    </div>

                    {visit.symptoms?.length > 0 && (
                      <div className="detail-group">
                        <span className="detail-label">Symptoms:</span>
                        <span className="detail-value symptoms">{visit.symptoms.join(', ')}</span>
                      </div>
                    )}

                    {visit.notes && (
                      <div className="detail-group notes">
                        <span className="detail-label">Notes:</span>
                        <p className="detail-value">{visit.notes}</p>
                      </div>
                    )}
                  </div>

                  <div className="visit-actions">
                    <button className="btn" onClick={() => editVisit(visit)}>Edit</button>
                    <button className="btn btn-danger" onClick={() => deleteVisit(visit.id)}>Delete</button>
                    <button className="btn" onClick={() => {
                      // quick copy summary to clipboard
                      const summary = `Visit ${new Date(visit.date).toLocaleString()}: BP ${visit.bloodPressure?.systolic || '--'}/${visit.bloodPressure?.diastolic || '--'} mmHg, Pulse ${visit.pulse || '--'} bpm, Temp ${visit.temperature || '--'}°C, Weight ${visit.weight || '--'} kg`;
                      navigator.clipboard?.writeText(summary).then(() => showToast('Summary copied'));
                    }}>Copy summary</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <Toast message={state.toast} onClose={() => dispatch({ type: 'SET_TOAST', toast: null })} />
    </div>
  );
};

MaternalHealth.propTypes = {
  motherName: PropTypes.string,
  ga: PropTypes.shape({ weeks: PropTypes.number, days: PropTypes.number }),
  edd: PropTypes.shape({ year: PropTypes.number, month: PropTypes.number, day: PropTypes.number })
};

MaternalHealth.defaultProps = {
  motherName: 'Patient',
  ga: { weeks: 0, days: 0 },
  edd: null
};

export default MaternalHealth;
