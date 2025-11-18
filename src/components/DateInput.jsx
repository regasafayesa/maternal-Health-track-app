import React, { useState } from 'react';
import { getMaxEthiopianDay } from '../utils/ethiopianDate';

export default function DateInput({ onCalculate }) {
  const [year, setYear] = useState('');
  const [month, setMonth] = useState('');
  const [day, setDay] = useState('');

  const parseInputNumber = (value) => {
    const parsed = parseInt(value, 10);
    return Number.isNaN(parsed) ? null : parsed;
  };

  const getCurrentMaxDay = () => {
    const monthNum = parseInputNumber(month);
    if (!monthNum) {
      return 30;
    }

    const yearNum = parseInputNumber(year);
    return getMaxEthiopianDay(monthNum, yearNum ?? undefined);
  };

  const handleYearChange = (e) => {
    const value = e.target.value;
    if (value === '' || (!isNaN(value) && parseInt(value) > 0)) {
      setYear(value);
      const monthNum = parseInputNumber(month);
      const dayNum = parseInputNumber(day);
      if (monthNum === 13 && dayNum) {
        const yearNum = parseInt(value, 10);
        const maxDay = getMaxEthiopianDay(monthNum, Number.isNaN(yearNum) ? undefined : yearNum);
        if (dayNum > maxDay) {
          setDay('');
        }
      }
    }
  };

  const handleMonthChange = (e) => {
    const value = e.target.value;
    if (value === '' || (!isNaN(value) && parseInt(value) >= 1 && parseInt(value) <= 13)) {
      setMonth(value);
      const monthNum = parseInt(value, 10);
      const dayNum = parseInputNumber(day);
      if (monthNum === 13 && dayNum) {
        const yearNum = parseInputNumber(year);
        const maxDay = getMaxEthiopianDay(monthNum, yearNum ?? undefined);
        if (dayNum > maxDay) {
          setDay('');
        }
      }
    }
  };

  const handleDayChange = (e) => {
    const value = e.target.value;
    const monthNum = parseInputNumber(month);
    const yearNum = parseInputNumber(year);
    const maxDay = monthNum ? getMaxEthiopianDay(monthNum, yearNum ?? undefined) : 30;
    if (value === '' || (!isNaN(value) && parseInt(value) >= 1 && parseInt(value) <= maxDay)) {
      setDay(value);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const yearNum = parseInt(year);
    const monthNum = parseInt(month);
    const dayNum = parseInt(day);

    if (!yearNum || !monthNum || !dayNum) {
      return;
    }

    onCalculate({ year: yearNum, month: monthNum, day: dayNum });
  };

  return (
    <form onSubmit={handleSubmit} className="date-input">
      <div className="input-group">
        <label htmlFor="year">Year</label>
        <input
          id="year"
          type="number"
          placeholder="e.g., 2016"
          value={year}
          onChange={handleYearChange}
          min="1"
          required
        />
      </div>
      <div className="input-group">
        <label htmlFor="month">Month (1-13)</label>
        <input
          id="month"
          type="number"
          placeholder="1-13"
          value={month}
          onChange={handleMonthChange}
          min="1"
          max="13"
          required
        />
      </div>
      <div className="input-group">
        <label htmlFor="day">Day (months 1-12: 1-30, Pagume: 1-5/6)</label>
        <input
          id="day"
          type="number"
          placeholder="e.g., 15 or Pagume 1-5/6"
          value={day}
          onChange={handleDayChange}
          min="1"
          max={getCurrentMaxDay()}
          required
        />
      </div>
      <button type="submit" className="calculate-btn">
        Calculate
      </button>
    </form>
  );
}

