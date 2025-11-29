import React, { useState, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { toEthiopian, toGregorian } from 'ethiopian-date';
import { getMaxEthiopianDay } from '../utils/ethiopianDate';
import '../styles/UltrasoundStyles.css';

// Merged & fixed component (no hour/minute inputs; GA hours removed)

const MS_PER_DAY = 24 * 60 * 60 * 1000;

const parseNumber = (value, fallback = null) => {
  if (value === '' || value === null || value === undefined) return fallback;
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};

const addDays = (date, days) => new Date(date.getTime() + Math.round(days * MS_PER_DAY));

export default function UltrasoundSection({ onCalculate }) {
  const [previousVisitDate, setPreviousVisitDate] = useState({ year: '', month: '', day: '' });
  const [previousGA, setPreviousGA] = useState({ weeks: '', days: '' });
  const [currentDate, setCurrentDate] = useState({ year: '', month: '', day: '' });
  const [useToday, setUseToday] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Prevent repeating identical calculations
  const lastCalcHash = useRef(null);

  // Helper: get max Ethiopian day for a month/year pair
  const getMaxDayFor = (dateState) => {
    const monthNum = parseNumber(dateState.month);
    if (monthNum == null) return 30;
    const yearNum = parseNumber(dateState.year);
    return getMaxEthiopianDay(monthNum, yearNum ?? undefined);
  };

  // Sync current date to today when useToday is enabled
  useEffect(() => {
    if (!useToday) return;
    const today = new Date();
    const [ey, em, ed] = toEthiopian(today.getFullYear(), today.getMonth() + 1, today.getDate());
    setCurrentDate({ year: String(ey), month: String(em), day: String(ed) });
  }, [useToday]);

  // Clamp days when month/year changes for prev/current date
  useEffect(() => {
    const maxDay = getMaxDayFor(previousVisitDate);
    const dayNum = parseNumber(previousVisitDate.day);
    if (dayNum != null && dayNum > maxDay) {
      setPreviousVisitDate(prev => ({ ...prev, day: String(maxDay) }));
    }
  }, [previousVisitDate.month, previousVisitDate.year]);
  
  useEffect(() => {
    const maxDay = getMaxDayFor(currentDate);
    const dayNum = parseNumber(currentDate.day);
    if (dayNum != null && dayNum > maxDay) {
      setCurrentDate(prev => ({ ...prev, day: String(maxDay) }));
    }
  }, [currentDate.month, currentDate.year]);

  const handleDateChange = (which, field, value) => {
    // which: 'previous' | 'current'
    const setter = which === 'previous' ? setPreviousVisitDate : setCurrentDate;
    const state = which === 'previous' ? previousVisitDate : currentDate;

    // allow clearing and numeric strings only
    const str = value === undefined || value === null ? '' : String(value);
    if (str === '') {
      setter(prev => ({ ...prev, [field]: '' }));
      return;
    }

    if (!/^\d+$/.test(str)) return; // block non-digits

    const num = parseInt(str, 10);

    // validate
    if (field === 'month') {
      if (num < 1 || num > 13) return;
    } else if (field === 'year') {
      if (num <= 0) return;
    } else if (field === 'day') {
      const maxDay = getMaxDayFor(state);
      if (num < 1 || num > maxDay) return;
    }

    // update
    setter(prev => {
      const next = { ...prev, [field]: String(num) };
      // if month/year changed, clamp the day to the new max (better UX than blanking)
      if ((field === 'month' || field === 'year') && prev.day !== '') {
        const dayNum = parseNumber(prev.day);
        const maxDay = getMaxDayFor(next);
        if (dayNum != null && dayNum > maxDay) next.day = String(maxDay);
      }
      return next;
    });
  };

  const handleGAChange = (field, value) => {
    const str = value === '' || value == null ? '' : String(value);
    if (str === '') {
      setPreviousGA(prev => ({ ...prev, [field]: '' }));
      return;
    }
    if (!/^\d+$/.test(str)) return;
    const n = parseInt(str, 10);
    if (field === 'weeks') {
      if (n < 0 || n > 42) return;
    } else if (field === 'days') {
      if (n < 0 || n >= 7) return;
    }
    setPreviousGA(prev => ({ ...prev, [field]: String(n) }));
  };

  const handleUseTodayChange = (e) => {
    const checked = !!e.target.checked;
    setUseToday(checked);
    if (checked) {
      const today = new Date();
      const [ey, em, ed] = toEthiopian(today.getFullYear(), today.getMonth() + 1, today.getDate());
      setCurrentDate({ year: String(ey), month: String(em), day: String(ed) });
    }
  };

  const hashInputs = (payload) => {
    try {
      return JSON.stringify(payload);
    } catch (e) {
      return String(Date.now());
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      const prevYear = parseNumber(previousVisitDate.year);
      const prevMonth = parseNumber(previousVisitDate.month);
      const prevDay = parseNumber(previousVisitDate.day);
      // hours/minutes removed; default to 0
      const prevHour = 0;
      const prevMinute = 0;

      const prevWeeks = parseNumber(previousGA.weeks);
      const prevDays = parseNumber(previousGA.days);
      const prevHoursGA = 0; // removed, not used

      const currYear = parseNumber(currentDate.year);
      const currMonth = parseNumber(currentDate.month);
      const currDay = parseNumber(currentDate.day);

      // basic validation
      if ([prevYear, prevMonth, prevDay].some(v => v == null)) {
        alert('Please enter a full previous visit date (Ethiopian year, month, day).');
        return;
      }
      if (prevWeeks == null || prevDays == null) {
        alert('Please enter the gestational age at previous visit (weeks and days).');
        return;
      }
      if ([currYear, currMonth, currDay].some(v => v == null)) {
        alert('Please enter the current date (or check "Use today").');
        return;
      }

      const inputHashPayload = {
        prev: { year: prevYear, month: prevMonth, day: prevDay, hour: prevHour, minute: prevMinute },
        ga: { weeks: prevWeeks, days: prevDays, hours: prevHoursGA },
        curr: { year: currYear, month: currMonth, day: currDay }
      };

      const inputHash = hashInputs(inputHashPayload);
      if (lastCalcHash.current && lastCalcHash.current === inputHash) {
        alert('This exact input was already calculated. Results are unchanged.');
        return;
      }

      // Convert previous -> Gregorian
      let prevGregorianArr;
      try {
        prevGregorianArr = toGregorian(prevYear, prevMonth, prevDay);
        if (!Array.isArray(prevGregorianArr) || prevGregorianArr.length < 3) throw new Error('Invalid conversion');
      } catch (err) {
        console.error(err);
        alert('Error converting previous Ethiopian date to Gregorian. Check the date values.');
        return;
      }
      const [pGy, pGm, pGd] = prevGregorianArr.map(n => parseInt(n, 10));
      const prevVisitDateObj = new Date(pGy, pGm - 1, pGd, prevHour, prevMinute, 0);

      // Convert current -> Gregorian (early) and validate ordering
      let currGregorianArr;
      try {
        currGregorianArr = toGregorian(currYear, currMonth, currDay);
        if (!Array.isArray(currGregorianArr) || currGregorianArr.length < 3) throw new Error('Invalid conversion');
      } catch (err) {
        console.error(err);
        alert('Error converting current Ethiopian date to Gregorian. Check the date values.');
        return;
      }
      const [cGy, cGm, cGd] = currGregorianArr.map(n => parseInt(n, 10));
      const currDateObj = new Date(cGy, cGm - 1, cGd, 0, 0, 0);

      if (prevVisitDateObj.getTime() > currDateObj.getTime()) {
        alert('Previous visit datetime cannot be after the current date.');
        return;
      }

      // LMP, EDD, current GA
      const totalPrevGADays = (prevWeeks * 7) + prevDays; // hours removed
      const lmpDateObj = addDays(prevVisitDateObj, -totalPrevGADays);
      const eddDateObj = addDays(lmpDateObj, 280);

      const diffMs = currDateObj.getTime() - lmpDateObj.getTime();
      const diffDays = Math.max(0, Math.floor(diffMs / MS_PER_DAY));
      const currGAWeeks = Math.floor(diffDays / 7);
      const currGADays = diffDays % 7;

      const lmpEthiopian = toEthiopian(lmpDateObj.getFullYear(), lmpDateObj.getMonth() + 1, lmpDateObj.getDate());
      const eddEthiopian = toEthiopian(eddDateObj.getFullYear(), eddDateObj.getMonth() + 1, eddDateObj.getDate());

      const result = {
        previousVisit: {
          ethiopian: { year: prevYear, month: prevMonth, day: prevDay },
          time: { hour: prevHour, minute: prevMinute },
          gregorian: { year: pGy, month: pGm, day: pGd, iso: prevVisitDateObj.toISOString() }
        },
        previousGA: { weeks: prevWeeks, days: prevDays },
        lmp: {
          gregorian: {
            year: lmpDateObj.getFullYear(),
            month: lmpDateObj.getMonth() + 1,
            day: lmpDateObj.getDate(),
            time: { hour: lmpDateObj.getHours(), minute: lmpDateObj.getMinutes() },
            iso: lmpDateObj.toISOString()
          },
          ethiopian: { year: lmpEthiopian[0], month: lmpEthiopian[1], day: lmpEthiopian[2] }
        },
        edd: {
          gregorian: {
            year: eddDateObj.getFullYear(),
            month: eddDateObj.getMonth() + 1,
            day: eddDateObj.getDate(),
            iso: eddDateObj.toISOString()
          },
          ethiopian: { year: eddEthiopian[0], month: eddEthiopian[1], day: eddEthiopian[2] }
        },
        currentDate: {
          ethiopian: { year: currYear, month: currMonth, day: currDay },
          gregorian: { year: cGy, month: cGm, day: cGd, iso: currDateObj.toISOString() }
        },
        currentGA: { weeks: currGAWeeks, days: currGADays, totalDays: diffDays }
      };

      // store hash
      lastCalcHash.current = inputHash;

      if (typeof onCalculate === 'function') {
        onCalculate(result);
      } else {
        console.log('Ultrasound calculation result:', result);
        alert(
          `LMP (Ethiopian): ${result.lmp.ethiopian.year}-${result.lmp.ethiopian.month}-${result.lmp.ethiopian.day}\n` +
          `EDD (Ethiopian): ${result.edd.ethiopian.year}-${result.edd.ethiopian.month}-${result.edd.ethiopian.day}\n` +
          `Current GA: ${result.currentGA.weeks} weeks + ${result.currentGA.days} days`
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="ultrasound-section" aria-live="polite">
      <h2 className="section-title">Ultrasound-Based Calculation</h2>
      <form onSubmit={handleSubmit} className="ultrasound-form">
        <section className="ultrasound-card" aria-labelledby="prev-visit-heading">
          <h3 id="prev-visit-heading" className="section-title">Previous Visit Information</h3>

          <div className="form-group">
            <label className="form-label">Previous Visit Date (Ethiopian Calendar)</label>
            <div className="date-inputs">
              <div className="input-group">
                <input
                  aria-label="Previous visit year"
                  id="prev-year"
                  type="number"
                  placeholder="Year"
                  value={previousVisitDate.year}
                  onChange={(e) => handleDateChange('previous', 'year', e.target.value)}
                  min="1"
                  max="9999"
                  required
                  className="form-control"
                />
                <span className="input-suffix">Year</span>
              </div>

              <div className="input-group">
                <select
                  aria-label="Previous visit month"
                  id="prev-month"
                  value={previousVisitDate.month}
                  onChange={(e) => handleDateChange('previous', 'month', e.target.value)}
                  className="form-control"
                  required
                >
                  <option value="">Month</option>
                  {Array.from({ length: 13 }, (_, i) => i + 1).map(m => (
                    <option key={m} value={m}>{m === 13 ? 'Pagume' : m}</option>
                  ))}
                </select>
              </div>

              <div className="input-group">
                <input
                  aria-label="Previous visit day"
                  id="prev-day"
                  type="number"
                  placeholder="Day"
                  value={previousVisitDate.day}
                  onChange={(e) => handleDateChange('previous', 'day', e.target.value)}
                  min="1"
                  max={getMaxDayFor(previousVisitDate)}
                  required
                  className="form-control"
                />
                <span className="input-suffix">{previousVisitDate.month === '13' ? '1-5/6' : '1-30'}</span>
              </div>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Gestational Age at Previous Visit</label>
            <div className="ga-inputs">
              <div className="input-group">
                <input
                  aria-label="Weeks at previous visit"
                  id="prev-weeks"
                  type="number"
                  placeholder="Weeks"
                  value={previousGA.weeks}
                  onChange={(e) => handleGAChange('weeks', e.target.value)}
                  min="0"
                  max="42"
                  required
                  className="form-control"
                />
                <span className="input-suffix">Weeks</span>
              </div>

              <div className="input-group">
                <input
                  aria-label="Days at previous visit"
                  id="prev-days"
                  type="number"
                  placeholder="Days"
                  value={previousGA.days}
                  onChange={(e) => handleGAChange('days', e.target.value)}
                  min="0"
                  max="6"
                  required
                  className="form-control"
                />
                <span className="input-suffix">Days (0-6)</span>
              </div>
            </div>
          </div>
        </section>

        <section className="ultrasound-card" aria-labelledby="current-date-heading">
          <h3 id="current-date-heading" className="section-title">Current Date</h3>

          <div className="form-group">
            <label className="checkbox-container">
              <input
                type="checkbox"
                checked={useToday}
                onChange={handleUseTodayChange}
                className="checkbox-input"
              />
              <span className="checkbox-label">Use today's date</span>
            </label>
          </div>

          <div className="form-group">
            <label className="form-label">Current Date (Ethiopian Calendar)</label>
            <div className="date-inputs">
              <div className="input-group">
                <input
                  aria-label="Current year"
                  id="curr-year"
                  type="number"
                  placeholder="Year"
                  value={currentDate.year}
                  onChange={(e) => handleDateChange('current', 'year', e.target.value)}
                  min="1"
                  max="9999"
                  required
                  disabled={useToday}
                  className="form-control"
                />
                <span className="input-suffix">Year</span>
              </div>

              <div className="input-group">
                <select
                  aria-label="Current month"
                  id="curr-month"
                  value={currentDate.month}
                  onChange={(e) => handleDateChange('current', 'month', e.target.value)}
                  required
                  disabled={useToday}
                  className="form-control"
                >
                  <option value="">Month</option>
                  {Array.from({ length: 13 }, (_, i) => i + 1).map(m => (
                    <option key={m} value={m}>{m === 13 ? 'Pagume' : m}</option>
                  ))}
                </select>
              </div>

              <div className="input-group">
                <input
                  aria-label="Current day"
                  id="curr-day"
                  type="number"
                  placeholder="Day"
                  value={currentDate.day}
                  onChange={(e) => handleDateChange('current', 'day', e.target.value)}
                  min="1"
                  max={getMaxDayFor(currentDate)}
                  required
                  disabled={useToday}
                  className="form-control"
                />
                <span className="input-suffix">{currentDate.month === '13' ? '1-5/6' : '1-30'}</span>
              </div>
            </div>
          </div>
        </section>
        
        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Calculating...' : 'Calculate EDD & GAddddd'}
          </button>
        </div>
      </form>
    </div>
  );
}

UltrasoundSection.propTypes = {
  onCalculate: PropTypes.func
};
