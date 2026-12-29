const printable = (ts) => '[\n' + ts.map((t) => '  ' + JSON.stringify(t)).join(',\n') + '\n]';
let data = simulate(sample),
  src = printable(sample);
function loadRelay(txt) {
  try {
    data = restore(JSON.parse(txt));
    src = printable(data.tasks);
    render();
  } catch (e) {
    toast(L('error') + ' · ' + e.message);
  }
}
function render() {
  $main.innerHTML =
    head() +
    '<div class="grid"><article>' +
    editor('JSON', src, L('task')) +
    '<div class="actions">' +
    btn('run', L(data?.passes ? 'retry' : 'run'), 'primary') +
    btn('reset', L('reset')) +
    btn('demo', L('demo')) +
    '</div><small>' +
    L('hint') +
    '</small></article><article id="out"></article></div>';
  fileInput(loadRelay);
  editable((s) => {
    src = s;
    data = null;
    $('#run').disabled = false;
    $('#run').textContent = L('run');
  });
  bind('demo', () => loadRelay(JSON.stringify(sample)));
  bind('reset', () => {
    try {
      data = simulate(JSON.parse(src));
      render();
    } catch (e) {
      error(e);
    }
  });
  bind('run', () => {
    try {
      data = simulate(JSON.parse(src), (data?.passes || 0) + 1);
      count();
      render();
    } catch (e) {
      error(e);
    }
  });
  if (!data) {
    $('#out').textContent = L('edit');
    return;
  }
  const { rows, log, passes, tasks } = data,
    n = rows.filter((x) => x.status === 'ok').length;
  $('#run').disabled = n === rows.length;
  $('#out').innerHTML =
    '<div class="row"><h2>' +
    L('result') +
    ' · ' +
    n +
    ' / ' +
    rows.length +
    '</h2>' +
    btn('export', L('save') + ' JSON') +
    '</div><div class="track"><i style="width:' +
    (100 * n) / rows.length +
    '%"></i></div><div class="scroll">' +
    rows
      .map(
        (t, i) =>
          '<div class="row"><div><bdi><b>' +
          String(i + 1).padStart(2, '0') +
          ' / ' +
          E(t.id) +
          '</b></bdi><br><small dir="ltr">' +
          (t.needs.length ? '← ' + t.needs.map(E).join(', ') : '◎') +
          (t.failOnce ? ' · failOnce' : '') +
          '</small></div><div>' +
          chip(L(t.status), t.status === 'ok' ? 'good' : t.status === 'fail' ? 'bad' : '') +
          ' × ' +
          t.attempts +
          '</div></div>',
      )
      .join('') +
    '</div><hr><h2>' +
    L('log') +
    '</h2>' +
    log
      .map(
        (e) =>
          '<code dir="ltr">#' +
          e.pass +
          ' &nbsp; ' +
          E(e.id) +
          ' → ' +
          L(e.status) +
          '</code><br>',
      )
      .join('');
  bind('export', () => saveJSON({ schema: 1, tasks, passes, log }));
}
