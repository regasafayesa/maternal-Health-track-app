import React, { useState } from 'react';
import { getMaxEthiopianDay } from '../utils/ethiopianDate';
import '../styles/LMPStyles.css';

const LMPSection = ({ onCalculate }) => {
  const [year, setYear] = useState('');
  const [month, setMonth] = useState('');
  const [day, setDay] = useState('');
  const [method, setMethod] = useState('lmp');

  const parseInputNumber = (value) => {
    const parsed = parseInt(value, 10);
    return Number.isNaN(parsed) ? null : parsed;
  };

  const getCurrentMaxDay = () => {
    const monthNum = parseInputNumber(month);
    if (!monthNum) return 30;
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
        if (dayNum > maxDay) setDay('');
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
        if (dayNum > maxDay) setDay('');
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

    if (!yearNum || !monthNum || !dayNum) return;
    onCalculate({ year: yearNum, month: monthNum, day: dayNum });
  };

  return (
    <div className="lmp-calculator">
      <div className="lmp-header">
        <h2>Pregnancy Calculator</h2>
        <p>Enter your Last Menstrual Period (LMP) to calculate your due date</p>
      </div>

      <form onSubmit={handleSubmit} className="lmp-form">
        <div className="date-inputs">
          <div className="input-group">
            <label htmlFor="year">Year</label>
            <input
              id="year"
              type="number"
              placeholder="e.g., 2023"
              value={year}
              onChange={handleYearChange}
              min="1"
              required
              className="year-input"
            />
          </div>
          
          <div className="input-group">
            <label htmlFor="month">Month</label>
            <select
              id="month"
              value={month}
              onChange={handleMonthChange}
              required
              className="month-select"
            >
              <option value="">Select Month</option>
              {Array.from({ length: 13 }, (_, i) => i + 1).map((m) => (
                <option key={m} value={m}>
                  {m === 13 ? 'Pagume' : m}
                </option>
              ))}
            </select>
          </div>
          
          <div className="input-group">
            <label htmlFor="day">Day</label>
            <input
              id="day"
              type="number"
              placeholder={month === '13' ? '1-5/6' : '1-30'}
              value={day}
              onChange={handleDayChange}
              min="1"
              max={getCurrentMaxDay()}
              required
              className="day-input"
            />
          </div>
        </div>
        
        <button type="submit" className="calculate-btn">
          Calculate Due Date
        </button>
      </form>
    </div>
  );
};

export default LMPSection;
