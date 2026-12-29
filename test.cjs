const a = require('node:assert/strict'),
  { sample, restore, simulate } = require('./core.js');
const s = simulate(sample, 1);
a.deepEqual(
  s.rows.map((x) => x.status),
  ['ok', 'fail', 'blocked'],
);
a.deepEqual(
  simulate(restore({ ...s, schema: 1 }).tasks, 2).rows.map((x) => x.attempts),
  [1, 2, 1],
);
a.throws(() => restore({ ...s, schema: 1, log: [] }));
for (const t of [
  [{ id: 'a', needs: ['b'] }],
  [{ id: 'a', needs: ['a'] }],
  [{ id: 'x' }, { id: 'x' }],
  [],
])
  a.throws(() => simulate(t));
a.equal(simulate([...sample].reverse(), 2).log.length, 4);
a.equal(simulate([...sample, { id: 'other' }], 1).rows.at(-1).status, 'ok');
