/*
  Run from the trusted repository root with jsdom 26.1.0 in NODE_PATH or beside
  this file. E.g. node --test /path/to/test_multi_replay.cjs
  All fixtures are local. HTML scripts are removed and only local bundles evaluated.
  The first cases compare against the real Python Sim on the same action sequence,
  with a manager approving every draft, instead of checking a single saved branch.
  Update selectors or the recording adapter if the page changes. Keep the behaviors.
*/
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {JSDOM}=require('jsdom');
const {execFileSync}=require('node:child_process');
const read=f=>require('node:fs').readFileSync('site/'+f,'utf8');
const html=read('index.html').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'');
const python=`
import sys,json
from arfollowup.story import Sim, MANAGER, DISPUTE_TEXT, AS_OF, Message
p, ids, dispute = json.loads(sys.argv[1])
s=Sim(p)
for name in ids:
    item=s.item(name)
    s.eng.decide_approval(item["id"], *MANAGER, "approve", version=item["version"])
if dispute:
    cust=s.ledger.invoices[dispute].customer_id
    s.ledger.add_message(Message("M-950",cust,AS_OF,DISPUTE_TEXT,None))
s.eng.run(s.rid)
print(json.dumps(dict(states=s.states(),receipts=s.receipts())))
`;
function engine(rules, ids, dispute) {
  return JSON.parse(execFileSync(process.env.PYTHON || 'python',['-c',python,JSON.stringify([rules,ids,dispute])],{
    encoding:'utf8',env:{...process.env,PYTHONDONTWRITEBYTECODE:'1'}}));
}
function session(t,rules='v2') {
  const dom=new JSDOM(html,{url:'https://example.invalid/#start',runScripts:'outside-only'});
  const w=dom.window,d=w.document;
  t.after(()=>w.close());
  w.scrollTo=()=>{};
  for (const f of ['data.js','app.js'])w.eval(read(f));
  const el=id=>d.getElementById(id),text=id=>el(id).textContent;
  function click(id){assert.ok(!el(id).disabled,id+' must be available');el(id).click()}
  function choose(id,value){el(id).value=value;assert.equal(el(id).value,value);el(id).dispatchEvent(new w.Event('change',{bubbles:true}))}
  function review(inv,reject=false){
    const card=[...el('inbox').querySelectorAll('.card')].find(c=>c.textContent.startsWith(inv+' '));
    assert.ok(card,'Missing draft for '+inv);
    const b=card.querySelectorAll('button')[reject?1:0];
    assert.ok(!b.disabled);b.click();
  }
  const row=inv=>[...el('book').rows].find(r=>r.cells[0].textContent===inv);
  const status=inv=>row(inv).cells[3].textContent.toUpperCase().replaceAll(' ','_');
  function dispute(inv){choose('s-dispute',inv);click('b-dispute')}
  function trace(inv){click('t-why');choose('trace-invoice',inv)}
  click('t-lab');
  if(rules==='v1')el('promptseg').querySelector('button').click();
  click('b-run');choose('s-role','ar_manager');
  return {el,text,status,review,click,dispute,trace,accepted:()=>Number(el('stats').querySelector('b').textContent)};
}
const A='INV-2041',B='INV-2043',C='INV-2048',H='INV-2042',J='INV-2052';
for(const [desc,rules,ids,dispute] of [
  ['Clean manager batch','v2',[A,B,C],null],
  ['Disputing Brightline cannot cancel the unrelated Atlas approval','v2',[A,B,C],B],
  ['Disputing the second Halcyon invoice must affect the first before handoff','v1',[H,J],J]
]){
  test(desc+' matches Python on all reviewed items',t=>{
    const p=session(t,rules),base=engine(rules,ids,dispute);
    ids.forEach(id=>p.review(id));
    if(dispute)p.dispute(dispute);
    p.click('b-send');
    assert.deepEqual([p.accepted(),...ids.map(p.status)],[base.receipts.length,...ids.map(id=>base.states[id])]);
  });
}
test('Separate provider acceptances in one batch have distinct receipt IDs',t=>{
  const p=session(t);
  for(const id of [A,B,C])p.review(id);
  p.click('b-send');
  const receipts=p.text('log').match(/msg-\d+/g)||[];
  assert.equal(new Set(receipts).size,3,'All three approvals currently claim msg-0001.');
});
test('Manager approving a clerk-eligible invoice is recorded as manager',t=>{
  const p=session(t);p.review(B);p.click('b-send');p.trace(B);
  assert.match(p.text('why-lines'),/manager[^.]{0,60}approv|approv[^.]{0,60}manager/i);
});
test('Returning to a previously selected trace reflects a late dispute without reselecting',t=>{
  const p=session(t);p.trace(B);p.click('t-lab');p.review(B);p.dispute(B);p.click('b-send');p.click('t-why');
  assert.match(p.text('why-lines'),/escalat|approval invalidated/i);
});
test('Trace shows the late customer message that stopped dispatch',t=>{
  const p=session(t);p.review(B);p.dispute(B);p.click('b-send');p.trace(B);
  assert.match(p.text('why-reply'),/disput|stop sending|stop contact/i);
});
test('Reset clears the previously selected recovery trace',t=>{
  const p=session(t);p.review(B);p.el('c-kill').checked=true;p.click('b-send');p.click('b-new');p.trace(B);
  assert.match(p.text('why-lines'),/receipt|recover|already delivered/i);
  p.click('t-lab');p.click('b-reset');p.click('t-why');
  assert.doesNotMatch(p.text('why-lines'),/msg-\d+|already delivered/i);
});
test('A rejection is visible on the trace for the selected invoice',t=>{
  const p=session(t);p.review(B,true);p.trace(B);
  assert.match(p.text('why-lines'),/reject/i);
});
test('The deliberately blind comparison discloses the duplicate in Trace',t=>{
  const p=session(t);p.review(B);p.el('c-kill').checked=true;p.el('c-naive').checked=true;
  p.click('b-send');p.click('b-new');assert.equal(p.accepted(),2);p.trace(B);
  assert.match(p.text('why-lines'),/duplicate|blind|twice|unsafe comparison/i);
});
test('The payment summary does not request another approval after version 2 was approved and recovered',t=>{
  const p=session(t);p.click('t-start');p.click('post-payment');
  const summary=p.el('payment-result').querySelector('p').textContent;
  assert.doesNotMatch(summary,/needs approval again|still needs approval/i);
});
test('A single protected crash restarts with exactly one provider acceptance',t=>{
  const p=session(t);p.review(B);p.el('c-kill').checked=true;p.click('b-send');p.click('b-new');
  assert.equal(p.accepted(),1);
  assert.equal(p.status(B),'SENT');
});
