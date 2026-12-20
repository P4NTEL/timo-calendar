import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addEventToDay, formatTime, parseSavedEvents, reminderDate } from '../lib/events.js';

test('adds an event without changing the original events', () => {
  const before = { '2026-12-20': [{ title: 'Gym', time: '18:00' }] };
  const after = addEventToDay(before, '2026-12-20', { title: 'Lecture', time: '09:00' });
  assert.deepEqual(after['2026-12-20'].map((e) => e.title), ['Lecture', 'Gym']);
  assert.equal(before['2026-12-20'].length, 1);
});

test('adds the first event of a day', () => {
  const after = addEventToDay({}, '2026-12-21', { title: 'Exam', time: '10:00' });
  assert.equal(after['2026-12-21'][0].title, 'Exam');
});

test('formats times with leading zeros', () => {
  assert.equal(formatTime(new Date(2026, 0, 1, 9, 5)), '09:05');
});

test('builds the reminder on the chosen day at the chosen time', () => {
  const date = reminderDate('2026-12-20', new Date(2020, 0, 1, 14, 30, 59));
  assert.equal(date.getTime(), new Date(2026, 11, 20, 14, 30).getTime());
});

test('saved events survive a round trip, and bad data gives an empty calendar', () => {
  const events = { '2026-12-20': [{ title: 'Gym', time: '18:00' }] };
  assert.deepEqual(parseSavedEvents(JSON.stringify(events)), events);
  for (const bad of [null, '', 'not json', '[]', '5']) assert.deepEqual(parseSavedEvents(bad), {});
});
