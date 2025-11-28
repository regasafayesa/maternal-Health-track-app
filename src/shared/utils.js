export const formatDate = (dateObj) => {
  if (!dateObj) return 'N/A';
  const { year, month, day } = dateObj;
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
};

export const formatGA = (ga) => {
  if (!ga) return 'N/A';
  return `${ga.weeks}w${ga.days ? ` ${ga.days}d` : ''}`;
};

// Add more utility functions as needed
