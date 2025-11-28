import React, { useState, useEffect } from 'react';
import { toEthiopian, toGregorian } from 'ethiopian-date';
import { getMaxEthiopianDay } from '../utils/ethiopianDate';
import '../styles/UltrasoundStyles.css';

const UltrasoundSection = ({ onCalculate }) => {
  const [previousVisitDate, setPreviousVisitDate] = useState({ year: '', month: '', day: '' });
  const [previousVisitTime, setPreviousVisitTime] = useState({ hour: '', minute: '' });
  const [previousGA, setPreviousGA] = useState({ weeks: '', days: '', hours: '' });
  const [currentDate, setCurrentDate] = useState({ year: '', month: '', day: '' });
  const [useToday, setUseToday] = useState(true);
  const MS_PER_DAY = 24 * 60 * 60 * 1000;

  const parseNumber = (value) => {
    const parsed = parseInt(value, 10);
    return isNaN(parsed) ? null : parsed;
  };

  const getMaxDayFor = (date) => {
    const monthNum = parseNumber(date.month);
    if (monthNum == null) return 30;
    const yearNum = parseNumber(date.year);
    return getMaxEthiopianDay(monthNum, yearNum ?? undefined);
  };

  const getDateStateHelpers = (state, setState) => ({
    handleChange: (field, value) => {
      const numericValue = parseNumber(value);
      const maxDay = getMaxDayFor({ ...state, [field]: value });
      
      if (field === 'day' && numericValue > maxDay) {
        value = maxDay.toString();
      }
      
      setState(prev => ({
        ...prev,
        [field]: value
      }));
    }
  });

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

  const handleGAChange = (field, value) => {
    if (field === 'weeks') {
      if (value === '' || (!isNaN(value) && parseInt(value, 10) >= 0 && parseInt(value, 10) <= 42)) {
        setPreviousGA(prev => ({ ...prev, weeks: value }));
      }
    } else if (field === 'days') {
      if (value === '' || (!isNaN(value) && parseInt(value, 10) >= 0 && parseInt(value, 10) < 7)) {
        setPreviousGA(prev => ({ ...prev, days: value }));
      }
    } else if (field === 'hours') {
      if (value === '' || (!isNaN(value) && parseInt(value, 10) >= 0 && parseInt(value, 10) < 24)) {
        setPreviousGA(prev => ({ ...prev, hours: value }));
      }
    }
  };

  const handleTimeChange = (field, value) => {
    const numericValue = value === '' ? '' : parseInt(value, 10);
    if (field === 'hour') {
      if (value === '' || (!isNaN(numericValue) && numericValue >= 0 && numericValue <= 23)) {
        setPreviousVisitTime(prev => ({ ...prev, hour: value }));
      }
    } else if (field === 'minute') {
      if (value === '' || (!isNaN(numericValue) && numericValue >= 0 && numericValue <= 59)) {
        setPreviousVisitTime(prev => ({ ...prev, minute: value }));
      }
    }
  };

  const addDays = (date, days) => {
    return new Date(date.getTime() + Math.round(days * MS_PER_DAY));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const prevYear = parseNumber(previousVisitDate.year);
    const prevMonth = parseNumber(previousVisitDate.month);
    const prevDay = parseNumber(previousVisitDate.day);
    const prevHour = parseNumber(previousVisitTime.hour) ?? 0;
    const prevMinute = parseNumber(previousVisitTime.minute) ?? 0;
    const prevWeeks = parseNumber(previousGA.weeks);
    const prevDays = parseNumber(previousGA.days);
    const prevHoursGA = parseNumber(previousGA.hours) ?? 0;
    const currYear = parseNumber(currentDate.year);
    const currMonth = parseNumber(currentDate.month);
    const currDay = parseNumber(currentDate.day);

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

    // Convert previous visit Ethiopian -> Gregorian
    let prevGregorianArr;
    try {
      prevGregorianArr = toGregorian(prevYear, prevMonth, prevDay);
      if (!Array.isArray(prevGregorianArr) || prevGregorianArr.length < 3) {
        throw new Error('toGregorian returned unexpected value');
      }
    } catch (err) {
      alert('Error converting previous Ethiopian date to Gregorian. Check the date values.');
      console.error(err);
      return;
    }

    const [pGy, pGm, pGd] = prevGregorianArr.map(n => parseInt(n, 10));
    const prevVisitDateObj = new Date(pGy, pGm - 1, pGd, prevHour, prevMinute, 0);

    // Calculate LMP and EDD
    const totalPrevGADays = (prevWeeks * 7) + prevDays + (prevHoursGA / 24);
    const lmpDateObj = addDays(prevVisitDateObj, -totalPrevGADays);
    const eddDateObj = addDays(lmpDateObj, 280);

    // Current date -> Gregorian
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
    
    const [cGy, cGm, cGd] = currGregorianArr.map(n => parseInt(n, 10));
    const currDateObj = new Date(cGy, cGm - 1, cGd, 0, 0, 0);

    // Calculate current GA
    const diffMs = currDateObj.getTime() - lmpDateObj.getTime();
    const diffDaysFloat = diffMs / MS_PER_DAY;
    const diffDays = Math.floor(diffDaysFloat);
    const currGAWeeks = Math.floor(diffDays / 7);
    const currGADays = diffDays % 7;

    // Build result object
    const lmpEthiopian = toEthiopian(lmpDateObj.getFullYear(), lmpDateObj.getMonth() + 1, lmpDateObj.getDate());
    const eddEthiopian = toEthiopian(eddDateObj.getFullYear(), eddDateObj.getMonth() + 1, eddDateObj.getDate());

    const result = {
      previousVisit: {
        ethiopian: { year: prevYear, month: prevMonth, day: prevDay },
        time: { hour: prevHour, minute: prevMinute },
        gregorian: { year: pGy, month: pGm, day: pGd }
      },
      previousGA: { weeks: prevWeeks, days: prevDays, hours: prevHoursGA },
      lmp: {
        gregorian: {
          year: lmpDateObj.getFullYear(),
          month: lmpDateObj.getMonth() + 1,
          day: lmpDateObj.getDate()
        },
        ethiopian: { 
          year: lmpEthiopian[0], 
          month: lmpEthiopian[1], 
          day: lmpEthiopian[2] 
        }
      },
      edd: {
        gregorian: {
          year: eddDateObj.getFullYear(),
          month: eddDateObj.getMonth() + 1,
          day: eddDateObj.getDate()
        },
        ethiopian: { 
          year: eddEthiopian[0], 
          month: eddEthiopian[1], 
          day: eddEthiopian[2] 
        }
      },
      currentGA: { 
        weeks: currGAWeeks, 
        days: currGADays, 
        totalDays: diffDays 
      }
    };

    if (typeof onCalculate === 'function') {
      onCalculate(result);
    } else {
      console.log('Ultrasound calculation result:', result);
      alert(`Calculated LMP (Ethiopian): ${result.lmp.ethiopian.year}-${result.lmp.ethiopian.month}-${result.lmp.ethiopian.day}\n` +
            `EDD (Ethiopian): ${result.edd.ethiopian.year}-${result.edd.ethiopian.month}-${result.edd.ethiopian.day}\n` +
            `Current GA: ${result.currentGA.weeks} weeks + ${result.currentGA.days} days`);
    }
  };

  const { handleChange: handleDateChange } = getDateStateHelpers(previousVisitDate, setPreviousVisitDate);
  const { handleChange: handleCurrentDateChange } = getDateStateHelpers(currentDate, setCurrentDate);

  return (
    <div className="ultrasound-section">
      <h2 className="section-title">Ultrasound-Based Calculation</h2>
      <form onSubmit={handleSubmit} className="ultrasound-form">
        <div className="ultrasound-card">
          <h3 className="section-title">Previous Visit Information</h3>
          
          <div className="form-section">
            <div className="form-group">
              <label className="form-label">Previous Visit Date (Ethiopian Calendar)</label>
              <div className="date-inputs">
                <div className="input-group">
                  <input
                    type="number"
                    placeholder="Year"
                    value={previousVisitDate.year}
                    onChange={(e) => handleDateChange('year', e.target.value)}
                    min="1"
                    max="9999"
                    required
                    className="form-control"
                  />
                  <span className="input-suffix">Year</span>
                </div>

                <div className="input-group">
                  <select
                    value={previousVisitDate.month}
                    onChange={(e) => handleDateChange('month', e.target.value)}
                    className="form-control"
                    required
                  >
                    <option value="">Month</option>
                    {Array.from({ length: 13 }, (_, i) => i + 1).map(month => (
                      <option key={month} value={month}>
                        {month}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="input-group">
                  <input
                    type="number"
                    placeholder="Day"
                    value={previousVisitDate.day}
                    onChange={(e) => handleDateChange('day', e.target.value)}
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

            <div className="form-group">
              <label className="form-label">Previous Visit Time (optional)</label>
              <div className="time-inputs">
                <div className="input-group">
                  <input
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
                  onChange={(e) => setUseToday(e.target.checked)}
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
                    type="number"
                    placeholder="Year"
                    value={currentDate.year}
                    onChange={(e) => handleCurrentDateChange('year', e.target.value)}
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
                    value={currentDate.month}
                    onChange={(e) => handleCurrentDateChange('month', e.target.value)}
                    className="form-control"
                    required
                    disabled={useToday}
                  >
                    <option value="">Month</option>
                    {Array.from({ length: 13 }, (_, i) => i + 1).map(month => (
                      <option key={month} value={month}>
                        {month}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="input-group">
                  <input
                    type="number"
                    placeholder="Day"
                    value={currentDate.day}
                    onChange={(e) => handleCurrentDateChange('day', e.target.value)}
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
    </div>
  );
};

export default UltrasoundSection;
