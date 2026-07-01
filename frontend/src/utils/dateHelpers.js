export const formatDate = (dateVal) => {
  if (!dateVal) return 'No due date';
  const date = new Date(dateVal);
  if (isNaN(date.getTime())) return 'Invalid date';
  
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export const getTodayString = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const isOverdue = (dateVal) => {
  if (!dateVal) return false;
  const date = new Date(dateVal);
  date.setHours(23, 59, 59, 999);
  const today = new Date();
  return date < today;
};
