import test from 'node:test';
import assert from 'node:assert/strict';
import { scoreAnswers } from '../src/scoring.js';

const questions = [
  { id: 1, correct_index: 0 },
  { id: 2, correct_index: 2 },
  { id: 3, correct_index: 1 },
];

test('counts every correct answer', () => {
  assert.deepEqual(scoreAnswers(questions, { 1: 0, 2: 2, 3: 1 }), { score: 3, total: 3 });
});

test('scores zero when every answer is wrong', () => {
  assert.deepEqual(scoreAnswers(questions, { 1: 1, 2: 0, 3: 0 }), { score: 0, total: 3 });
});

test('unanswered questions do not score', () => {
  assert.deepEqual(scoreAnswers(questions, { 1: 0 }), { score: 1, total: 3 });
});

test('answers sent as text are not accepted', () => {
  assert.deepEqual(scoreAnswers(questions, { 1: '0' }), { score: 0, total: 3 });
});

test('missing answers count as zero', () => {
  assert.deepEqual(scoreAnswers(questions, undefined), { score: 0, total: 3 });
});
