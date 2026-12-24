import assert from 'node:assert/strict';
import { allowLoss, trackDominance } from '../src/core/loss-limit.js';
import type { Star } from '../src/core/types.js';

const emperor = (subjects: number): Star =>
  ({ id: 'e', ruler: 'e', subjects: Array.from({ length: subjects }, (_, i) => `s${i}`) }) as unknown as Star;
const allowed = (star: Star, phase: number): number =>
  Array.from({ length: 30 }, () => allowLoss(star, phase)).filter(Boolean).length;

assert.equal(allowed(emperor(11), 100), 30, 'small empires are not limited');

const large = emperor(20);
trackDominance([large], 100);
assert.equal(allowed(large, 100), 4, 'a newly dominant empire loses at most 4 per window');
assert.equal(allowed(large, 101), 0, 'the allowance is shared across the window');
assert.equal(allowed(large, 120), 4, 'the next window starts afresh');

trackDominance([large], 300);
assert.equal(allowed(large, 300), 8, 'one extra loss per 50 phases of dominance');

large.subjects = [];
trackDominance([large], 320);
assert.equal(large.dominantSince, undefined, 'age resets once the empire shrinks');

console.log('loss limit smoke passed');
