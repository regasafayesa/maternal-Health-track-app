export function isEthiopianLeapYear(year) {
  if (typeof year !== 'number' || Number.isNaN(year)) {
    return false;
  }

  // Ethiopian leap year (Pagume 6) occurs when (year + 1) is divisible by 4.
  return ((year + 1) % 4) === 0;
}

export function getMaxEthiopianDay(month, year) {
  if (month === 13) {
    if (typeof year === 'number' && !Number.isNaN(year)) {
      return isEthiopianLeapYear(year) ? 6 : 5;
    }

    // When the year is unknown (e.g., during input), allow up to 6 because the
    // final validation will run with the concrete year.
    return 6;
  }

  return 30;
}

export function validateEthiopianDate(date, label = 'Date') {
  const { year, month, day } = date;

  if (typeof year !== 'number' || Number.isNaN(year) || year < 1) {
    throw new Error(`${label} year must be a positive number`);
  }

  if (typeof month !== 'number' || Number.isNaN(month) || month < 1 || month > 13) {
    throw new Error(`${label} month must be between 1 and 13`);
  }

  if (typeof day !== 'number' || Number.isNaN(day) || day < 1) {
    throw new Error(`${label} day must be at least 1`);
  }

  const maxDay = getMaxEthiopianDay(month, year);

  if (day > maxDay) {
    throw new Error(`${label} day must be between 1 and ${maxDay} for month ${month}`);
  }
}

