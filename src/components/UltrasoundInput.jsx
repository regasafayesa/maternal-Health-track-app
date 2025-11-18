import React, { useState, useEffect } from 'react';
import { toEthiopian } from 'ethiopian-date';
import { getMaxEthiopianDay } from '../utils/ethiopianDate';

export default function UltrasoundInput({ onCalculate }) {
  const [previousVisitDate, setPreviousVisitDate] = useState({ year: '', month: '', day: '' });
  const [previousGA, setPreviousGA] = useState({ weeks: '', days: '' });
  const [currentDate, setCurrentDate] = useState({ year: '', month: '', day: '' });
  const [useToday, setUseToday] = useState(true);

  const parseNumber = (value) => {
    const parsed = parseInt(value, 10);
    return Number.isNaN(parsed) ? null : parsed;
  };

  const getMaxDayFor = (date) => {
    const monthNum = parseNumber(date.month);
    if (!monthNum) {
      return 30;
    }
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

  // Set today's date in Ethiopian calendar on component mount
  useEffect(() => {
    if (useToday) {
      const today = new Date();
      const todayEthiopian = toEthiopian(today.getFullYear(), today.getMonth() + 1, today.getDate());
      setCurrentDate({
        year: todayEthiopian[0].toString(),
        month: todayEthiopian[1].toString(),
        day: todayEthiopian[2].toString()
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

    if (!isValid) {
      return;
    }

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
      if (value === '' || (!isNaN(value) && parseInt(value) >= 0 && parseInt(value) <= 42)) {
        setPreviousGA({ ...previousGA, weeks: value });
      }
    } else if (field === 'days') {
      if (value === '' || (!isNaN(value) && parseInt(value) >= 0 && parseInt(value) < 7)) {
        setPreviousGA({ ...previousGA, days: value });
      }
    }
  };

  const handleUseTodayChange = (e) => {
    setUseToday(e.target.checked);
    if (e.target.checked) {
      const today = new Date();
      const todayEthiopian = toEthiopian(today.getFullYear(), today.getMonth() + 1, today.getDate());
      setCurrentDate({
        year: todayEthiopian[0].toString(),
        month: todayEthiopian[1].toString(),
        day: todayEthiopian[2].toString()
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const prevYear = parseInt(previousVisitDate.year, 10);
    const prevMonth = parseInt(previousVisitDate.month, 10);
    const prevDay = parseInt(previousVisitDate.day, 10);
    const prevWeeks = parseInt(previousGA.weeks, 10);
    const prevDays = parseInt(previousGA.days, 10);
    const currYear = parseInt(currentDate.year, 10);
    const currMonth = parseInt(currentDate.month, 10);
    const currDay = parseInt(currentDate.day, 10);

    if ([prevYear, prevMonth, prevDay].some((val) => Number.isNaN(val))) {
      return;
    }

    if (Number.isNaN(prevWeeks) || Number.isNaN(prevDays)) {
      return;
    }

    if ([currYear, currMonth, currDay].some((val) => Number.isNaN(val))) {
      return;
    }

    onCalculate({
      previousVisitDate: { year: prevYear, month: prevMonth, day: prevDay },
      previousGA: { weeks: prevWeeks, days: prevDays },
      currentDate: { year: currYear, month: currMonth, day: currDay }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="ultrasound-input">
      <div className="input-section-group">
        <h4 className="section-subtitle">Previous Visit Information</h4>
        <div className="input-group">
          <label htmlFor="prev-date">Previous Visit Date (Ethiopian Calendar)</label>
          <div className="date-inputs-row">
            <div className="input-group">
              <input
                id="prev-year"
                type="number"
                placeholder="Year"
                value={previousVisitDate.year}
                onChange={(e) => handleDateChange('previous', 'year', e.target.value)}
                min="1"
                required
              />
            </div>
            <div className="input-group">
              <input
                id="prev-month"
                type="number"
                placeholder="Month (1-13)"
                value={previousVisitDate.month}
                onChange={(e) => handleDateChange('previous', 'month', e.target.value)}
                min="1"
                max="13"
                required
              />
            </div>
            <div className="input-group">
              <input
                id="prev-day"
                type="number"
                placeholder="Day (months 1-12: 1-30, Pagume: 1-5/6)"
                value={previousVisitDate.day}
                onChange={(e) => handleDateChange('previous', 'day', e.target.value)}
                min="1"
                max={getMaxDayFor(previousVisitDate)}
                required
              />
            </div>
          </div>
        </div>
        <div className="ga-input-row">
          <div className="input-group">
            <label htmlFor="prev-weeks">GA at Previous Visit - Weeks</label>
            <input
              id="prev-weeks"
              type="number"
              placeholder="e.g., 12"
              value={previousGA.weeks}
              onChange={(e) => handleGAChange('weeks', e.target.value)}
              min="0"
              max="42"
              required
            />
          </div>
          <div className="input-group">
            <label htmlFor="prev-days">GA at Previous Visit - Days</label>
            <input
              id="prev-days"
              type="number"
              placeholder="e.g., 3"
              value={previousGA.days}
              onChange={(e) => handleGAChange('days', e.target.value)}
              min="0"
              max="6"
              required
            />
          </div>
        </div>
      </div>

      <div className="input-section-group">
        <h4 className="section-subtitle">Current Date</h4>
        <div className="checkbox-group">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={useToday}
              onChange={handleUseTodayChange}
            />
            <span>Use today's date</span>
          </label>
        </div>
        <div className="input-group">
          <label htmlFor="curr-date">Current Date (Ethiopian Calendar)</label>
          <div className="date-inputs-row">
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
              />
            </div>
            <div className="input-group">
              <input
                id="curr-month"
                type="number"
                placeholder="Month (1-13)"
                value={currentDate.month}
                onChange={(e) => handleDateChange('current', 'month', e.target.value)}
                min="1"
                max="13"
                required
                disabled={useToday}
              />
            </div>
            <div className="input-group">
              <input
                id="curr-day"
                type="number"
                placeholder="Day (months 1-12: 1-30, Pagume: 1-5/6)"
                value={currentDate.day}
                onChange={(e) => handleDateChange('current', 'day', e.target.value)}
                min="1"
                max={getMaxDayFor(currentDate)}
                required
                disabled={useToday}
              />
            </div>
          </div>
        </div>
      </div>

      <button type="submit" className="calculate-btn">
        Calculate Current GA & EDD
      </button>
    </form>
  );
}
