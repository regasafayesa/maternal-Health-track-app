import React, { useState, useEffect } from 'react';
import { toEthiopian, toGregorian } from 'ethiopian-date'; // <-- toGregorian is required
import { getMaxEthiopianDay } from '../utils/ethiopianDate';
import '../styles/UltrasoundStyles.css';

export default function UltrasoundInput({ onCalculate }) {
  const [previousVisitDate, setPreviousVisitDate] = useState({ year: '', month: '', day: '' });
  const [previousVisitTime, setPreviousVisitTime] = useState({ hour: '', minute: '' }); // new
  const [previousGA, setPreviousGA] = useState({ weeks: '', days: '' , hours: ''}); // optional hours
  const [currentDate, setCurrentDate] = useState({ year: '', month: '', day: '' });
  const [useToday, setUseToday] = useState(true);
  const MS_PER_DAY = 24 * 60 * 60 * 1000;

  const parseNumber = (value) => {
    const parsed = parseInt(value, 10);
    return Number.isNaN(parsed) ? null : parsed;
  };

  const getMaxDayFor = (date) => {
    const monthNum = parseNumber(date.month);
    if (monthNum == null) return 30; // default
    const yearNum = parseNumber(date.year);
    return getMaxEthiopianDay(monthNum, yearNum ?? undefined);
  };

  const getDateStateHelpers = (dateType) => {
    if (dateType === 'previous') {
      return {
        state: previousVisitDate,
        setter: setPreviousVisitDate
      };
    }
    return {
      state: currentDate,
      setter: setCurrentDate
    };
  };

  // Set today's date in Ethiopian calendar on mount (and when useToday toggles)
  useEffect(() => {
    if (useToday) {
      const today = new Date();
      const todayEthiopian = toEthiopian(today.getFullYear(), today.getMonth() + 1, today.getDate());
      setCurrentDate({
        year: String(todayEthiopian[0]),
        month: String(todayEthiopian[1]),
        day: String(todayEthiopian[2])
      });
    }
  }, [useToday]);

  const handleDateChange = (dateType, field, value) => {
    const { state, setter } = getDateStateHelpers(dateType);
    let isValid = false;
    const numericValue = parseInt(value, 10);

    if (field === 'month') {
      isValid = value === '' || (!Number.isNaN(numericValue) && numericValue >= 1 && numericValue <= 13);
    } else if (field === 'year') {
      isValid = value === '' || (!Number.isNaN(numericValue) && numericValue > 0);
    } else if (field === 'day') {
      const maxDay = getMaxDayFor(state);
      isValid = value === '' || (!Number.isNaN(numericValue) && numericValue >= 1 && numericValue <= maxDay);
    }

    if (!isValid) return;

    let nextState = { ...state, [field]: value };

    if ((field === 'month' || field === 'year') && nextState.day !== '') {
      const dayNum = parseNumber(nextState.day);
      const maxDay = getMaxDayFor(nextState);
      if (dayNum && dayNum > maxDay) {
        nextState = { ...nextState, day: '' };
      }
    }

    setter(nextState);
  };

  const handleGAChange = (field, value) => {
    if (field === 'weeks') {
      if (value === '' || (!isNaN(value) && parseInt(value, 10) >= 0 && parseInt(value, 10) <= 42)) {
        setPreviousGA({ ...previousGA, weeks: value });
      }
    } else if (field === 'days') {
      if (value === '' || (!isNaN(value) && parseInt(value, 10) >= 0 && parseInt(value, 10) < 7)) {
        setPreviousGA({ ...previousGA, days: value });
      }
    } else if (field === 'hours') {
      if (value === '' || (!isNaN(value) && parseInt(value, 10) >= 0 && parseInt(value, 10) < 24)) {
        setPreviousGA({ ...previousGA, hours: value });
      }
    }
  };

  const handleTimeChange = (field, value) => {
    const numericValue = value === '' ? '' : parseInt(value, 10);
    if (field === 'hour') {
      if (value === '' || (!isNaN(numericValue) && numericValue >= 0 && numericValue <= 23)) {
        setPreviousVisitTime({ ...previousVisitTime, hour: value });
      }
    } else if (field === 'minute') {
      if (value === '' || (!isNaN(numericValue) && numericValue >= 0 && numericValue <= 59)) {
        setPreviousVisitTime({ ...previousVisitTime, minute: value });
      }
    }
  };

  const handleUseTodayChange = (e) => {
    setUseToday(e.target.checked);
    if (e.target.checked) {
      const today = new Date();
      const todayEthiopian = toEthiopian(today.getFullYear(), today.getMonth() + 1, today.getDate());
      setCurrentDate({
        year: String(todayEthiopian[0]),
        month: String(todayEthiopian[1]),
        day: String(todayEthiopian[2])
      });
    }
  };

  // helper to add days
  const addDays = (date, days) => {
    return new Date(date.getTime() + Math.round(days * MS_PER_DAY));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // parse previous visit date
    const prevYear = parseNumber(previousVisitDate.year);
    const prevMonth = parseNumber(previousVisitDate.month);
    const prevDay = parseNumber(previousVisitDate.day);

    // parse previous time (optional — default to 0:0)
    const prevHour = parseNumber(previousVisitTime.hour) ?? 0;
    const prevMinute = parseNumber(previousVisitTime.minute) ?? 0;

    // parse previous GA
    const prevWeeks = parseNumber(previousGA.weeks);
    const prevDays = parseNumber(previousGA.days);
    const prevHoursGA = parseNumber(previousGA.hours) ?? 0;

    // parse current date
    const currYear = parseNumber(currentDate.year);
    const currMonth = parseNumber(currentDate.month);
    const currDay = parseNumber(currentDate.day);

    // basic validation
    if ([prevYear, prevMonth, prevDay].some((v) => v == null)) {
      alert('Please enter a full previous visit date (Ethiopian year, month, day).');
      return;
    }
    if (prevWeeks == null || prevDays == null) {
      alert('Please enter the gestational age at previous visit (weeks and days).');
      return;
    }
    if ([currYear, currMonth, currDay].some((v) => v == null)) {
      alert('Please enter the current date (or check "Use today").');
      return;
    }

    // Convert previous visit Ethiopian -> Gregorian (expects numeric ints)
    let prevGregorianArr;
    try {
      prevGregorianArr = toGregorian(prevYear, prevMonth, prevDay); // returns [gy, gm, gd]
      if (!Array.isArray(prevGregorianArr) || prevGregorianArr.length < 3) {
        throw new Error('toGregorian returned unexpected value');
      }
    } catch (err) {
      alert('Error converting previous Ethiopian date to Gregorian. Check the date values.');
      console.error(err);
      return;
    }

    const [pGy, pGm, pGd] = prevGregorianArr.map((n) => parseInt(n, 10));
    const prevVisitDateObj = new Date(pGy, pGm - 1, pGd, prevHour, prevMinute, 0);

    // total GA in days (include optional hours fraction)
    const totalPrevGADays = (prevWeeks * 7) + prevDays + (prevHoursGA / 24);

    // LMP = previous visit datetime - gestational age at that time
    const lmpDateObj = addDays(prevVisitDateObj, -totalPrevGADays);

    // EDD = LMP + 280 days
    const eddDateObj = addDays(lmpDateObj, 280);

    // current date -> convert to Gregorian
    let currGregorianArr;
    try {
      currGregorianArr = toGregorian(currYear, currMonth, currDay);
      if (!Array.isArray(currGregorianArr) || currGregorianArr.length < 3) {
        throw new Error('toGregorian returned unexpected value for current date');
      }
    } catch (err) {
      alert('Error converting current Ethiopian date to Gregorian. Check the date values.');
      console.error(err);
      return;
    }
    const [cGy, cGm, cGd] = currGregorianArr.map((n) => parseInt(n, 10));
    const currDateObj = new Date(cGy, cGm - 1, cGd, 0, 0, 0);

    // compute current GA = difference between current date and LMP
    const diffMs = currDateObj.getTime() - lmpDateObj.getTime();
    const diffDaysFloat = diffMs / MS_PER_DAY;
    const diffDays = Math.floor(diffDaysFloat);
    const currGAWeeks = Math.floor(diffDays / 7);
    const currGADays = diffDays % 7;

    // Build Ethiopian representations of LMP and EDD
    const lmpEthiopian = toEthiopian(lmpDateObj.getFullYear(), lmpDateObj.getMonth() + 1, lmpDateObj.getDate());
    const eddEthiopian = toEthiopian(eddDateObj.getFullYear(), eddDateObj.getMonth() + 1, eddDateObj.getDate());

    // Prepare result object
    const result = {
      previousVisit: {
        ethiopian: { year: prevYear, month: prevMonth, day: prevDay },
        time: { hour: prevHour, minute: prevMinute },
        gregorian: { year: pGy, month: pGm, day: pGd, dateObj: prevVisitDateObj.toISOString() }
      },
      previousGA: { weeks: prevWeeks, days: prevDays, hours: prevHoursGA },
      lmp: {
        gregorian: {
          year: lmpDateObj.getFullYear(),
          month: lmpDateObj.getMonth() + 1,
          day: lmpDateObj.getDate(),
          time: { hour: lmpDateObj.getHours(), minute: lmpDateObj.getMinutes() },
          dateObjISO: lmpDateObj.toISOString()
        },
        ethiopian: { year: lmpEthiopian[0], month: lmpEthiopian[1], day: lmpEthiopian[2] }
      },
      edd: {
        gregorian: {
          year: eddDateObj.getFullYear(),
          month: eddDateObj.getMonth() + 1,
          day: eddDateObj.getDate(),
          dateObjISO: eddDateObj.toISOString()
        },
        ethiopian: { year: eddEthiopian[0], month: eddEthiopian[1], day: eddEthiopian[2] }
      },
      currentDate: {
        ethiopian: { year: currYear, month: currMonth, day: currDay },
        gregorian: { year: cGy, month: cGm, day: cGd, dateObj: currDateObj.toISOString() }
      },
      currentGA: { weeks: currGAWeeks, days: currGADays, totalDays: diffDays }
    };

    // call callback with results
    if (typeof onCalculate === 'function') {
      onCalculate(result);
    } else {
      // fallback: show results in console
      console.log('Ultrasound calculation result:', result);
      alert(`Calculated LMP (Ethiopian): ${result.lmp.ethiopian.year}-${result.lmp.ethiopian.month}-${result.lmp.ethiopian.day}\n` +
            `EDD (Ethiopian): ${result.edd.ethiopian.year}-${result.edd.ethiopian.month}-${result.edd.ethiopian.day}\n` +
            `Current GA: ${result.currentGA.weeks} weeks + ${result.currentGA.days} days`);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="ultrasound-form">
      <div className="ultrasound-card">
        <h3 className="section-title">Previous Visit Information</h3>

        <div className="form-section">
          <div className="form-group">
            <label className="form-label">Previous Visit Date (Ethiopian Calendar)</label>
            <div className="date-inputs">
              <div className="input-group">
                <input
                  id="prev-year"
                  type="number"
                  placeholder="Year"
                  value={previousVisitDate.year}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === '' || /^\d+$/.test(value)) {
                      handleDateChange('previous', 'year', value);
                    }
                  }}
                  min="1"
                  max="9999"
                  required
                  className="form-control"
                />
                <span className="input-suffix">Year</span>
              </div>

              <div className="input-group">
                <select
                  id="prev-month"
                  value={previousVisitDate.month}
                  onChange={(e) => handleDateChange('previous', 'month', e.target.value)}
                  required
                  className="form-control"
                >
                  <option value="">Month</option>
                  {Array.from({ length: 13 }, (_, i) => i + 1).map((m) => (
                    <option key={m} value={m}>
                      {m === 13 ? 'Pagume' : m}
                    </option>
                  ))}
                </select>
              </div>

              <div className="input-group">
                <input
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
                <span className="input-suffix">
                  {previousVisitDate.month === '13' ? '1-5/6' : '1-30'}
                </span>
              </div>
            </div>
          </div>

          {/* time input for previous visit */}
          <div className="form-group">
            <label className="form-label">Previous Visit Time (optional)</label>
            <div className="time-inputs">
              <div className="input-group">
                <input
                  id="prev-hour"
                  type="number"
                  placeholder="Hour"
                  value={previousVisitTime.hour}
                  onChange={(e) => handleTimeChange('hour', e.target.value)}
                  min="0"
                  max="23"
                  className="form-control"
                />
                <span className="input-suffix">Hour (0-23)</span>
              </div>

              <div className="input-group">
                <input
                  id="prev-minute"
                  type="number"
                  placeholder="Minute"
                  value={previousVisitTime.minute}
                  onChange={(e) => handleTimeChange('minute', e.target.value)}
                  min="0"
                  max="59"
                  className="form-control"
                />
                <span className="input-suffix">Minute (0-59)</span>
              </div>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Gestational Age at Previous Visit</label>
            <div className="ga-inputs">
              <div className="input-group">
                <input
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

              <div className="input-group">
                <input
                  id="prev-hours-ga"
                  type="number"
                  placeholder="Hours (optional)"
                  value={previousGA.hours}
                  onChange={(e) => handleGAChange('hours', e.target.value)}
                  min="0"
                  max="23"
                  className="form-control"
                />
                <span className="input-suffix">Hours (optional)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="ultrasound-card">
        <h3 className="section-title">Current Date</h3>

        <div className="form-section">
          <div className="form-group">
            <label className="checkbox-container">
              <input
                type="checkbox"
                checked={useToday}
                onChange={handleUseTodayChange}
                className="checkbox-input"
              />
              <span className="checkmark"></span>
              <span className="checkbox-label">Use today's date</span>
            </label>
          </div>

          <div className="form-group">
            <label className="form-label">Current Date (Ethiopian Calendar)</label>
            <div className="date-inputs">
              <div className="input-group">
                <input
                  id="curr-year"
                  type="number"
                  placeholder="Year"
                  value={currentDate.year}
                  onChange={(e) => handleDateChange('current', 'year', e.target.value)}
                  min="1"
                  required
                  disabled={useToday}
                  className="form-control"
                />
                <span className="input-suffix">Year</span>
              </div>

              <div className="input-group">
                <select
                  id="curr-month"
                  value={currentDate.month}
                  onChange={(e) => handleDateChange('current', 'month', e.target.value)}
                  required
                  disabled={useToday}
                  className="form-control"
                >
                  <option value="">Month</option>
                  {Array.from({ length: 13 }, (_, i) => i + 1).map((m) => (
                    <option key={m} value={m}>
                      {m === 13 ? 'Pagume' : m}
                    </option>
                  ))}
                </select>
              </div>

              <div className="input-group">
                <input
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
                <span className="input-suffix">
                  {currentDate.month === '13' ? '1-5/6' : '1-30'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          Calculate EDD & GA
        </button>
      </div>
    </form>
  );
}
