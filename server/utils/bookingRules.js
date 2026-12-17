const BOOKING_DURATION_MINUTES = 120;
const MAX_PARTY_SIZE = 20;
const ACTIVE_BOOKING_STATUSES = ['pending', 'confirmed'];

const STATUS_TRANSITIONS = {
  pending: ['pending', 'confirmed', 'cancelled'],
  confirmed: ['confirmed', 'cancelled', 'completed'],
  cancelled: ['cancelled'],
  completed: ['completed'],
};

function timeToMinutes(value) {
  if (typeof value !== 'string') {
    return null;
  }

  const [hours, minutes] = value.split(':').map(Number);

  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return null;
  }

  return hours * 60 + minutes;
}

function getCurrentDateTimeInTimeZone(timeZone, now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-AU', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);

  const values = Object.fromEntries(
    parts
      .filter((part) => part.type !== 'literal')
      .map((part) => [part.type, part.value])
  );

  return {
    date: `${values.year}-${values.month}-${values.day}`,
    minutes: Number(values.hour) * 60 + Number(values.minute),
  };
}

function isFutureBooking(bookingDate, bookingTime, timeZone) {
  const bookingMinutes = timeToMinutes(bookingTime);

  if (bookingMinutes === null) {
    return false;
  }

  const current = getCurrentDateTimeInTimeZone(timeZone);

  if (bookingDate > current.date) {
    return true;
  }

  return bookingDate === current.date && bookingMinutes > current.minutes;
}

function isWithinOpeningHours(bookingTime, openingTime, closingTime) {
  // Some restaurants may not publish opening hours. In that case the booking
  // is allowed and the restaurant can confirm or reject it manually.
  if (!openingTime || !closingTime) {
    return true;
  }

  const start = timeToMinutes(bookingTime);
  const opening = timeToMinutes(openingTime);
  const closing = timeToMinutes(closingTime);

  if (start === null || opening === null || closing === null) {
    return false;
  }

  // Equal opening and closing times are treated as open 24 hours.
  if (opening === closing) {
    return true;
  }

  const end = start + BOOKING_DURATION_MINUTES;

  if (closing > opening) {
    return start >= opening && end <= closing;
  }

  // Overnight trading, for example 17:00-01:00.
  return start >= opening || end <= closing;
}

function canTransitionStatus(currentStatus, nextStatus) {
  return STATUS_TRANSITIONS[currentStatus]?.includes(nextStatus) || false;
}

module.exports = {
  ACTIVE_BOOKING_STATUSES,
  BOOKING_DURATION_MINUTES,
  MAX_PARTY_SIZE,
  canTransitionStatus,
  isFutureBooking,
  isWithinOpeningHours,
};
