const sample = [
  { id: 'patch' },
  { id: 'test', needs: ['patch'], failOnce: true },
  { id: 'report', needs: ['test'] },
];
function compile(tasks) {
  if (!Array.isArray(tasks) || !tasks.length || tasks.length > 200) throw Error('1–200');
  const pending = new Map(),
    ordered = [],
    done = new Set();
  for (const t of tasks) {
    if (!t || typeof t.id !== 'string' || !/^[\w.-]{1,64}$/.test(t.id) || pending.has(t.id))
      throw Error('id');
    if (
      Object.keys(t).some((k) => !['id', 'needs', 'failOnce'].includes(k)) ||
      ('failOnce' in t && typeof t.failOnce !== 'boolean')
    )
      throw Error('failOnce / needs');
    const needs = t.needs === undefined ? [] : t.needs;
    if (!Array.isArray(needs) || needs.length > 200 || new Set(needs).size !== needs.length)
      throw Error('needs');
    pending.set(t.id, { id: t.id, needs, failOnce: !!t.failOnce });
  }
  for (const t of pending.values())
    for (const dep of t.needs) if (!pending.has(dep)) throw Error('needs: ' + t.id);
  while (pending.size) {
    let n = pending.size;
    for (const [k, t] of pending)
      if (t.needs.every((x) => done.has(x))) {
        ordered.push(t);
        done.add(k);
        pending.delete(k);
      }
    if (n === pending.size) throw Error('↻ ' + pending.keys().next().value);
  }
  return ordered;
}
// Replay from the original graph so an imported status cannot skip a dependency.
function simulate(tasks, passes = 0) {
  const graph = compile(tasks),
    log = [],
    state = new Map();
  if (!Number.isInteger(passes) || passes < 0 || passes > graph.length + 1) throw Error('passes');
  for (let i = 1; i <= passes; i++) {
    const before = log.length;
    for (const t of graph) {
      if (state.get(t.id) === 'ok' || !t.needs.every((k) => state.get(k) === 'ok')) continue;
      const status = t.failOnce && !state.has(t.id) ? 'fail' : 'ok';
      state.set(t.id, status);
      log.push({ pass: i, id: t.id, status });
    }
    if (before === log.length) throw Error('passes');
  }
  const rows = graph.map((t) => ({
    ...t,
    status:
      state.get(t.id) || (t.needs.every((k) => state.get(k) === 'ok') ? 'ready' : 'blocked'),
    attempts: log.filter((e) => e.id === t.id).length,
  }));
  return { tasks, passes, rows, log };
}
function restore(v) {
  if (Array.isArray(v)) return simulate(v);
  if (v?.schema !== 1 || !Number.isInteger(v.passes)) throw Error('schema');
  const s = simulate(v.tasks, v.passes);
  if (JSON.stringify(v.log) !== JSON.stringify(s.log)) throw Error('log');
  return s;
}
if (typeof module !== 'undefined') module.exports = { sample, restore, simulate };
