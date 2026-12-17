/*
  Synthetic acceptance checks for the static replay. Run in the repo root with
  jsdom 26.1.0 installed beside this file or available in NODE_PATH.
  node --test /path/to/test_replay_parity.cjs
  Uses only local files and never loads network resources. No browser required.
  If the page is redesigned, keep these business expectations and update selectors.
*/
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');
const fs = require('node:fs');
const file = name => fs.readFileSync('site/' + name, 'utf8');
const markup = file('index.html').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'');
function open(t) {
  const app = new JSDOM(markup, {url: 'https://demo.example/#start', runScripts:'outside-only'});
  const w = app.window, d = w.document;
  t.after(() => w.close());
  w.scrollTo = () => {};
  for (const f of ['data.js','app.js']) w.eval(file(f));
  const el = id => d.getElementById(id);
  const text = id => el(id).textContent;
  const press = id => { assert.ok(!el(id).disabled, id + ' must be available'); el(id).click(); };
  const choose = (id,value) => {
    el(id).value = value;
    assert.equal(el(id).value,value);
    el(id).dispatchEvent(new w.Event('change', {bubbles:true}));
  };
  const card = id => [...el('inbox').querySelectorAll('.card')].find(x => x.textContent.startsWith(id+' '));
  const approve = id => {
    const action = card(id).querySelector('button');
    assert.equal(action.disabled,false);
    action.focus(); action.click();
  };
  const row = id => [...el('book').querySelectorAll('tr')].find(r => r.cells[0].textContent===id).textContent;
  return {w,d,el,text,press,choose,approve,card,row};
}

test('Trace must explain the late dispute after approval, even when no earlier reply existed', t => {
  const {press,choose,approve,row,text}=open(t);
  press('t-lab'); press('b-run'); approve('INV-2043');
  choose('s-dispute','INV-2043'); press('b-dispute'); press('b-send');
  assert.match(row('INV-2043'),/escalated/i);
  press('t-why'); choose('trace-invoice','INV-2043');
  assert.match(text('why-lines')+text('why-reply'),/disput|approval void|approval invalid|escalat/i,
    'The trace reads the initial snapshot and omits the customer dispute and invalidated approval.');
});

test('Trace distinguishes recovered delivery from waiting for review', t => {
  const {press,choose,approve,row,text,el}=open(t);
  press('t-lab'); press('b-run'); approve('INV-2043');
  el('c-kill').checked=true; press('b-send'); press('b-new');
  assert.match(row('INV-2043'),/sent/i);
  press('t-why'); choose('trace-invoice','INV-2043');
  assert.match(text('why-lines')+text('why-spans'),/recover|already delivered|receipt|previously delivered/i,
    'The trace has no recovery event even though the worker recorded the original receipt.');
});

test('A posted payment is either carried into the replay or explicitly scoped to an independent example', t => {
  const {press,text,card}=open(t);
  press('post-payment'); assert.match(text('payment-result'),/1,500/);
  const isolated=/separate (example|scenario|simulation|drill)|standalone (example|scenario)|independent (example|scenario|simulation|drill)|does (not|n’t) (affect|update|change)/i;
  if (isolated.test(text('payment-case'))) return;
  press('t-lab'); press('b-run');
  assert.doesNotMatch(card('INV-2043')?.textContent||'',/2,150/,
    'Start displays $1,500 due for 2043, then Run it offers $2,150 without saying the payment drill is separate.');
});

test('A hold on the wrong date cannot score a full pass', t => {
  const {w}=open(t);
  const invoice='INV-2046';
  const queued=w.DEMO.v1.items.find(i=>i.invoice===invoice);
  const graded=w.DEMO.evals.book.v1.rows.find(i=>i.invoice===invoice);
  assert.ok(queued.hold_until==='2026-12-21'||!graded.ok,
    'The expected hold ends Dec 21. v1 uses '+queued.hold_until+' and currently scores correct.');
});

test('The example table shows why the same out-of-office label failed on the date', t => {
  const {el,press}=open(t);
  press('t-evals');
  const rows = [...el('cmp').querySelectorAll('tr')];
  for (const [id,day] of [['c08','04'],['c20','03']]) {
    const row=rows.find(r=>r.cells[0].textContent===id);
    const scores=[...row.cells].slice(2).map(c=>c.textContent).join(' ');
    assert.match(scores,new RegExp('2027-01-'+day+'|missing date|date missing|no date|date mismatch','i'),
      id+' displays three identical intent labels without showing the failed date.');
  }
});

test('After a keyboard approval, focus must remain on a meaningful control or status', t => {
  const {d,press,approve}=open(t);
  press('t-lab'); press('b-run'); approve('INV-2043');
  assert.ok(d.activeElement && d.activeElement!==d.body && d.activeElement.isConnected,
    'Rerendering the queue removes the focused button and leaves focus on the document body.');
});
