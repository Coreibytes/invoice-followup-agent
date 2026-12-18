/* Run from the project root. Each branch has one manager, one overnight run,
   all selected approvals, zero or one dispute and one worker handoff.
   The reference is a fresh Python engine run for each action set. */
const {JSDOM}=require('jsdom');
const {execFileSync}=require('node:child_process');
const read=f=>require('node:fs').readFileSync('site/'+f,'utf8');
const html=read('index.html').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'');
const crash=process.argv.includes("--crash");
const python=`
import itertools,json,sys
crash = sys.argv[1]=="true"
from arfollowup.story import Sim, MANAGER, DISPUTE_TEXT, SimulatedCrash, AS_OF, Message, queued
out=[]
for version in ["v2","v1"]:
    drafts=queued(version)
    for count in range(1,len(drafts)+1):
        for chosen in itertools.combinations(drafts,count):
            for disputed in (None,*chosen):
                s=Sim(version)
                for i in chosen:
                    item=s.item(i)
                    s.eng.decide_approval(item["id"],*MANAGER,"approve",version=item["version"])
                if disputed:
                    cust=s.ledger.invoices[disputed].customer_id
                    s.ledger.add_message(Message("M-950",cust,AS_OF,DISPUTE_TEXT,None))
                try:
                    s.engine("worker-1",faults={'after_gateway_before_mark':int(crash)}).run(s.rid)
                except SimulatedCrash:
                    s.clock.advance(400)
                    s.engine("worker-2").run(s.rid)
                out.append(dict(version=version,chosen=chosen,disputed=disputed,states=s.states(),accepted=len(s.receipts())))
                s.store.db.close()
print(json.dumps(out))
`;
const cases=JSON.parse(execFileSync(process.env.PYTHON || 'python',['-c',python,String(crash)],{encoding:'utf8'}));
if(!cases.length)throw Error('No scenarios generated');
const summary={},dom=new JSDOM(html,{url:'https://demo.invalid/#start',runScripts:'outside-only'});
const w=dom.window,d=w.document;
w.scrollTo=()=>{};
for(const f of ['data.js','app.js'])w.eval(read(f));
const el=id=>d.getElementById(id);
function click(b){if(!b||b.disabled)throw Error('Unreachable button');b.click()}
function choose(id,v){el(id).value=v;if(el(id).value!==v)throw Error('Missing '+v);el(id).dispatchEvent(new w.Event('change',{bubbles:true}))}
click(el('t-lab'));
for(const c of cases){
  click(el('b-reset'));
  click(el('promptseg').querySelectorAll('button')[c.version==='v1'?0:1]);
  click(el('b-run'));choose('s-role','ar_manager');
  for(const id of c.chosen){
    const card=[...el('inbox').querySelectorAll('.card')].find(q=>q.textContent.startsWith(id+' '));
    click(card.querySelector('button'));
  }
  if(c.disputed){choose('s-dispute',c.disputed);click(el('b-dispute'))}
  el('c-kill').checked=crash;
  click(el('b-send'));
  if(crash&&!el('b-new').disabled)click(el('b-new'));
  const states=Object.fromEntries([...el('book').rows].map(r=>[r.cells[0].textContent,r.cells[3].textContent.toUpperCase().replaceAll(' ','_')]));
  const accepted=Number(el('stats').querySelector('b').textContent);
  const diff=Object.keys(c.states).filter(id=>c.states[id]!==states[id]);
  const total=summary[c.version]??={cases:0,withDispute:0,wrongCount:0,wrongStateOrCount:0,cleanMismatches:0};
  total.cases++;if(c.disputed)total.withDispute++;
  if(accepted!==c.accepted)total.wrongCount++;
  if(accepted!==c.accepted||diff.length){
    total.wrongStateOrCount++;
    if(!c.disputed)total.cleanMismatches++;
    console.log(JSON.stringify({rules:c.version,approved:c.chosen,disputed:c.disputed,acceptedByPython:c.accepted,acceptedInPage:accepted,differences:diff.map(id=>[id,c.states[id],states[id]])}));
  }
}
dom.window.close();
console.log(crash?"Recovery":"Ordinary", JSON.stringify(summary));
if(summary.v1?.cases!==111||summary.v2?.cases!==19||Object.values(summary).some(s=>s.wrongStateOrCount))process.exitCode=1;
