const test = require('node:test');
const assert = require('node:assert/strict');

const {
  isNonEmptyString,
  isValidDate,
  isValidEmail,
  isValidHttpUrl,
  isValidTime,
  optionalString,
  parsePositiveInteger,
} = require('../utils/validation');

test('email validation accepts normal addresses and rejects malformed input', () => {
  assert.equal(isValidEmail('user@example.com'), true);
  assert.equal(isValidEmail('not-an-email'), false);
  assert.equal(isValidEmail('user@example'), false);
  assert.equal(isValidEmail(null), false);
});

test('date validation rejects impossible calendar dates', () => {
  assert.equal(isValidDate('2026-12-17'), true);
  assert.equal(isValidDate('2026-02-30'), false);
  assert.equal(isValidDate('17/12/2026'), false);
});

test('time validation accepts HH:MM and rejects invalid hours', () => {
  assert.equal(isValidTime('09:30'), true);
  assert.equal(isValidTime('23:59:59'), true);
  assert.equal(isValidTime('24:00'), false);
  assert.equal(isValidTime('9pm'), false);
});

test('positive integer parsing enforces the maximum party size', () => {
  assert.equal(parsePositiveInteger('4', 20), 4);
  assert.equal(parsePositiveInteger(20, 20), 20);
  assert.equal(parsePositiveInteger(21, 20), null);
  assert.equal(parsePositiveInteger(0, 20), null);
  assert.equal(parsePositiveInteger(2.5, 20), null);
  assert.equal(parsePositiveInteger('four', 20), null);
});

test('optional strings are trimmed and empty values become null', () => {
  assert.equal(optionalString('  Window seat  ', 100), 'Window seat');
  assert.equal(optionalString('', 100), null);
  assert.equal(optionalString(undefined, 100), null);
  assert.equal(optionalString('x'.repeat(101), 100), undefined);
});

test('required strings and URLs are validated', () => {
  assert.equal(isNonEmptyString('Sample Bistro', 150), true);
  assert.equal(isNonEmptyString('   ', 150), false);
  assert.equal(isValidHttpUrl('https://example.com'), true);
  assert.equal(isValidHttpUrl('javascript:alert(1)'), false);
  assert.equal(isValidHttpUrl(null), true);
});
