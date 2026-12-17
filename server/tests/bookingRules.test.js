const test = require('node:test');
const assert = require('node:assert/strict');

const {
  BOOKING_DURATION_MINUTES,
  MAX_PARTY_SIZE,
  canTransitionStatus,
  isFutureBooking,
  isWithinOpeningHours,
} = require('../utils/bookingRules');

test('booking policy constants are explicit', () => {
  assert.equal(BOOKING_DURATION_MINUTES, 120);
  assert.equal(MAX_PARTY_SIZE, 20);
});

test('future bookings are accepted and past bookings are rejected', () => {
  assert.equal(
    isFutureBooking('2999-01-01', '18:00', 'Australia/Adelaide'),
    true
  );
  assert.equal(
    isFutureBooking('2000-01-01', '18:00', 'Australia/Adelaide'),
    false
  );
});

test('a two-hour seating must fit within normal opening hours', () => {
  assert.equal(isWithinOpeningHours('18:00', '11:00', '22:00'), true);
  assert.equal(isWithinOpeningHours('20:00', '11:00', '22:00'), true);
  assert.equal(isWithinOpeningHours('20:01', '11:00', '22:00'), false);
  assert.equal(isWithinOpeningHours('10:59', '11:00', '22:00'), false);
});

test('overnight opening hours are supported', () => {
  assert.equal(isWithinOpeningHours('23:00', '17:00', '01:00'), true);
  assert.equal(isWithinOpeningHours('00:30', '17:00', '01:00'), false);
  assert.equal(isWithinOpeningHours('16:59', '17:00', '01:00'), false);
});

test('missing opening hours do not block a booking', () => {
  assert.equal(isWithinOpeningHours('18:00', null, null), true);
});

test('equal opening and closing times mean 24-hour trading', () => {
  assert.equal(isWithinOpeningHours('03:00', '00:00', '00:00'), true);
});

test('booking status transitions are controlled', () => {
  assert.equal(canTransitionStatus('pending', 'confirmed'), true);
  assert.equal(canTransitionStatus('pending', 'cancelled'), true);
  assert.equal(canTransitionStatus('confirmed', 'completed'), true);
  assert.equal(canTransitionStatus('pending', 'completed'), false);
  assert.equal(canTransitionStatus('cancelled', 'confirmed'), false);
  assert.equal(canTransitionStatus('completed', 'pending'), false);
});
