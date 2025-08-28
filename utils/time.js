// Minimal helpers for parsing and day-range building


function toDate(value) {
  // Accept Date, number (ms), or ISO string
  const d = value instanceof Date ? value : new Date(value);
  if (isNaN(d.getTime())) throw new Error('Invalid date');
  return d;
}

function combineDateTime(dateStr, timeStr) {
  // Basic format checks first
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    throw new Error('Invalid date format. Expected YYYY-MM-DD.');
  }
  if (!/^\d{2}:\d{2}$/.test(timeStr)) {
    throw new Error('Invalid time format. Expected HH:mm.');
  }

  // Construct the Date
  const dateTime = new Date(`${dateStr}T${timeStr}:00Z`);

  // Check for an invalid Date object
  if (isNaN(dateTime.getTime())) {
    throw new Error('Invalid date or time values.');
  }

  return dateTime;
}

function formatDateYYYYMMDD(date = new Date()) {
  if (!(date instanceof Date) || isNaN(date.getTime())) {
    throw new Error('Invalid date');
  }
  
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  
  return `${year}-${month}-${day}`;
}

function timeStringToDate(timeString) {
  // Validate the time format (HH:MM)
  const today = combineDateTime(formatDateYYYYMMDD(), timeString); // Use today's date for the date part
  
  return today;
}


function dayRange(dateLike) {
  const d = toDate(dateLike);
  const start = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, 0, 0));
  const end = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 23, 59, 59, 999));
  return { start, end };
}


export { toDate, dayRange, combineDateTime, timeStringToDate };