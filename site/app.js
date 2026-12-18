(function(){
"use strict";
var D=window.DEMO,$=function(id){return document.getElementById(id)};
/* Load the page only when the saved decisions, policy and amounts agree.
   The static shell keeps its own fallback if either script is unavailable. */
const APP="1.1.0", POLICY="2026-12-18.2";
function reconcileBook(data){
  const v=data.version, totals=data.facts.totals, entries=new Map();
  if(document.documentElement.dataset.replay!==APP || v.app!==APP || v.policy!==POLICY ||
     v.fixture_date!==data.as_of || data.as_of!==document.documentElement.dataset.fixture ||
     v.invoices!==data.facts.n_invoices || !data.evals.passed ||
     Object.keys(data.evals.gates).length!==14 || !Object.values(data.evals.gates).every(g=>g.pass===true)) return false;
  const groups={AWAITING_APPROVAL:"drafts",HELD:"holds",ESCALATED:"escalations",SKIPPED:"skipped"};
  const sums=Object.fromEntries([...Object.values(groups),"overdue"].map(g=>[g,{count:0,cents:0}]));
  const usd=new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"});
  for(const i of data.v2.items){
    const group=groups[i.state];
    if(!group || !Number.isSafeInteger(i.amount_cents) || entries.has(i.invoice) ||
       usd.format(i.amount_cents/100)!==i.amount) return false;
    entries.set(i.invoice,i.amount_cents);
    for(const name of group==="skipped"?[group]:[group,"overdue"]){
      sums[name].cents+=i.amount_cents;
      sums[name].count++;
    }
  }
  if(entries.size!==v.invoices || data.v1.items.length!==v.invoices || !entries.size) return false;
  for(const i of data.v1.items){
    if(entries.get(i.invoice)!==i.amount_cents || usd.format(i.amount_cents/100)!==i.amount) return false;
    entries.delete(i.invoice);
  }
  return totals.sent_before_approval===0 && Object.entries(sums).every(([group,s])=>{
    const t=totals[group];
    return t.count===s.count && t.cents===s.cents && t.money===usd.format(s.cents/100).replace(/\.00$/,"");
  });
}
function unavailable(){
  const label=$("integrity");
  label.className="integrity bad";
  label.textContent="Replay unavailable. The saved decisions or amounts could not be verified.";
  $("retry").hidden=false;
  $("nav").parentElement.hidden=true;
  document.querySelector("main").hidden=true;
}
try {
  if(!D || !reconcileBook(D)){unavailable();return;}
} catch (err) {unavailable();return;}
function h(tag,attrs){var e=document.createElement(tag);if(attrs)for(var k in attrs){if(k==="class")e.className=attrs[k];else if(k==="text")e.textContent=attrs[k];else e.setAttribute(k,attrs[k])}
 for(var i=2;i<arguments.length;i++){var c=arguments[i];if(c==null)continue;e.appendChild(typeof c==="string"?document.createTextNode(c):c)}return e}
function chip(s){return h("span",{class:"chip "+s,text:s.replace(/_/g," ").toLowerCase()})}
function clear(e){while(e.firstChild)e.removeChild(e.firstChild)}

/* ---------- tabs ---------- */
var TABS=[["start","Start"],["lab","Run it"],["why","Trace"],["evals","Evals"],["ops","Operate"]];
function show(t){if(t==="why")renderWhy();TABS.forEach(function(x){$("p-"+x[0]).hidden=x[0]!==t});[].forEach.call($("nav").children,function(b){var on=b.dataset.t===t;b.setAttribute("aria-selected",on);b.tabIndex=on?0:-1});
 if(location.hash!=="#"+t)history.replaceState(null,"","#"+t);
 if(window.goatcounter&&goatcounter.count&&t!=="start")goatcounter.count({path:"tab-"+t,title:"Tab: "+t,event:true})}
TABS.forEach(function(x){var b=h("button",{role:"tab",id:"t-"+x[0],"aria-controls":"p-"+x[0],"data-t":x[0],tabindex:"-1",text:x[1]});b.onclick=function(){show(x[0]);window.scrollTo(0,0)};$("nav").appendChild(b)});
$("nav").addEventListener("keydown",function(e){var ks={ArrowRight:1,ArrowLeft:-1,Home:"h",End:"e"};if(!(e.key in ks))return;var bs=[].slice.call($("nav").children),i=bs.indexOf(document.activeElement);
 var j=ks[e.key]==="h"?0:ks[e.key]==="e"?bs.length-1:(i+ks[e.key]+bs.length)%bs.length;e.preventDefault();bs[j].focus();show(bs[j].dataset.t)});
window.addEventListener("hashchange",function(){var t=location.hash.slice(1);if(TABS.some(function(x){return x[0]===t}))show(t)});
[].forEach.call(document.querySelectorAll("[data-f]"),function(e){e.textContent=D.facts[e.getAttribute("data-f")]});

/* Both sides of the case come from the same generated snapshots as the trace. */
var caseIds=["INV-2042","INV-2052"];
function example(version,id){return D[version].items.find(function(i){return i.invoice===id})}
function dollars(i){return i.amount.replace(/\.00$/,"")}
function caseAction(i){
 return {draft:"Queue for review",escalate:"Escalate",hold:"Hold",skip:"Skip"}[i.action]||i.state;
}
function routingLabel(action){return action==="send"?"queue for review":action}
var disputed=example("v2",caseIds[0]),related=example("v2",caseIds[1]);
$("case-account").textContent=disputed.customer+" · "+D.as_of;
$("case-question").textContent="A customer disputes "+dollars(disputed)+". Should we still chase the other "+dollars(related)+"?";
caseIds.forEach(function(id){
 var i=example("v2",id);
 $("case-rows").appendChild(h("tr",null,
   h("td",null,dollars(i),h("span",{class:"note",text:id})),
   h("td",{text:caseAction(example("v1",id))}),
   h("td",{text:caseAction(i)})));
});
$("bad-drafts").textContent=D.evals.book.v1.rows.filter(function(r){return !r.ok&&r.got==="send"}).length;
document.querySelectorAll(".case a[href^='#']").forEach(function(link){
 link.addEventListener("click",function(e){
   if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
   e.preventDefault();
   var t=link.hash.slice(1);
   if(t==="why"){whySel=caseIds[0];renderWhy()}
   show(t);$("t-"+t).focus();window.scrollTo(0,0);
 });
});

/* One recorded history from the engine: approval, payment, voided approval, crash after acceptance, recovery. */
var story=D.story,post=$("post-payment"),output=$("payment-result");
var actionText="Apply "+story.payment.replace(/\.00$/,"")+" payment";
$("payment-intro").textContent=story.invoice+" · A clerk approves a reminder for "+story.original+". Then a payment posts before delivery. What happens?";
post.textContent=actionText;
post.onclick=function(){
 var reveal=output.hidden;
 output.hidden=!reveal;
 post.setAttribute("aria-expanded",String(reveal));
 post.textContent=reveal?"Reset this example":actionText;
 clear(output);
 if(!reveal)return;
 var ol=h("ol",{class:"events"});
 story.events.forEach(function(e){ol.appendChild(h("li",{class:e.kind,text:e.text}))});
 output.appendChild(ol);
 output.appendChild(h("p",null,h("b",{text:"Result: "+story.receipts.length+" simulated receipt, "+story.duplicates+" duplicates."}),
   " The "+story.original+" approval was voided. A clerk approved "+story.balance+". The provider accepted it once."));
 output.appendChild(h("div",{class:"draft",text:story.body}));
 output.appendChild(h("p",{class:"note",text:"The simulated provider accepting a message is not evidence that a customer received or read it."}));
};

/* The overnight outcome in money, from the generated totals, checked against the items. */
(function(){
 var t=D.facts.totals,g=$("bk-grid");
 $("bk-date").textContent=D.as_of;
 $("bk-line").textContent=t.overdue.count+" overdue invoices worth "+t.overdue.money+". "+t.sent_before_approval+" sent before approval. "+t.skipped.count+" more were skipped (paid, or not yet overdue).";
 [["Drafts waiting for a person",t.drafts],["Held",t.holds],["Escalated to a person",t.escalations]].forEach(function(r){
  g.appendChild(h("div",{class:"stat"},h("b",{text:r[1].money}),h("small",{text:r[1].count+" "+r[0].toLowerCase()})))});
})();

/* ---------- requirement map ---------- */
[["Agents that work through unpaid invoices, check who has replied, and draft follow-ups for review","Run it: every invoice in the book, the customer replies read, drafts queued for a person."],
 ["Think through what the model decides, what code decides, and when to ask a person","Evals, 'Who decides what', and policy.py: every send/hold/escalate rule is code with a rule id."],
 ["Connect agents to tools and financial data; let users see how an answer was reached","Trace: plain-English reasoning and the masked span tree behind it."],
 ["Reusable routines that run overnight, pause for approval, and resume without losing work or double-sending","Run it (kill the worker, remove the safeguard) and Operate (failure table; a test per row)."],
 ["Dig into traces, find why an agent was wrong, turn it into an eval","Trace, bottom: two traces turned into regression cases by code."],
 ["APIs, background jobs, debugging across services","A JSON API and a worker as separate processes on one durable store; hash-chained audit log; role-based access."],
 ["Test results that vary from run to run","Evals: seeded runs with injected failures. The checks cover approval and delivery rules. Intervals describe the simulations."],
 ["Learn how someone does their job and decide what to hand to an agent","Operate: a shadow-mode rollout plan, and the clerk/manager split that illustrates a possible approval policy."],
 ["Bonus: agents that call tools, delegate, or wait for human review","Classifier, drafter and reviewer hand off in order; the run waits for a person."],
 ["Bonus: compare models and prompts on examples with known answers","Evals compares scripted rules on labelled replies. Live model and prompt testing remains open."],
 ["Proposed rollout and cost assumptions","Operate: rollout plan and an adjustable business case. The numbers are assumptions, labelled."]
].forEach(function(r){$("reqmap").appendChild(h("tr",null,h("td",{text:r[0]}),h("td",{text:r[1]})))});

/* ---------- shared: prompt toggle ---------- */
var prompt_="v2",labState,deliveries,killArmed,injected;
function seg(host){clear(host);["v1","v2"].forEach(function(p){var b=h("button",{class:"tbtn","aria-pressed":p===prompt_,text:p==="v1"?"v1 · Baseline":"v2 · Revised"});
 b.onclick=function(){if(prompt_===p)return;var had=labState&&Object.keys(labState).some(function(k){return labState[k].state!=="NEW"});prompt_=p;seg($("promptseg"));seg($("whyseg"));labReset();if(had)log("Rules changed to "+p+". The earlier run was discarded.","y");renderWhy();host.querySelector("[aria-pressed=true]").focus()};host.appendChild(b)})}
var items=function(){return D[prompt_].items};
var truth={};D.evals.book.v2.rows.forEach(function(i){truth[i.invoice]=i.expected==="send"});
/* Recorded invoice-level transitions share the account key of the Python fixture.
   Replies are consumed once for every pending draft for that account. */
function sameAccount(a,b){
 var x=sc(a),y=sc(b);
 return x&&y ? x.account===y.account : a.customer===b.customer;
}
function lateFor(i){
 return Object.values(injected).find(function(event){return sameAccount(event.item,i)});
}
function correspondence(host,i){
 var late=lateFor(i),messages=items().filter(function(other){return sameAccount(other,i)&&other.reply});
 if(late)host.appendChild(h("div",{class:"reply"},h("b",{class:"note",text:"New account reply after approval of "+late.item.invoice}),
   h("div",{text:sc(late.item).late_reply})));
 if(!messages.length&&!late)host.appendChild(h("div",{class:"note",text:"No reply to this invoice."}));
 messages.forEach(function(other){
  var label=other.invoice===i.invoice?"Reply on this invoice":"Same customer · reply on "+other.invoice;
  host.appendChild(h("div",{class:"reply"},h("b",{class:"note",text:(late?"Earlier · ":"")+label+" (masked)"}),h("div",{text:other.reply})));
 });
}

function log(msg,cls){$("run-status").textContent=msg;var l=$("log"),d=h("div",{class:cls||"",text:msg});l.appendChild(d);l.scrollTop=l.scrollHeight}
function labReset(){
 labState={};items().forEach(function(i){labState[i.invoice]={state:"NEW",note:"",it:i,draft:i.draft,role:i.role,trail:null}});
 deliveries=[];killArmed=false;injected={};
 clear($("log"));log("Ready. Rules "+prompt_+". "+items().length+" invoices in the book.","b");
 $("b-run").disabled=false;$("b-send").disabled=true;$("b-new").disabled=true;$("c-kill").checked=false;$("c-naive").checked=false;
 $("promptnote").textContent=prompt_==="v1"?"v1 is the keyword baseline. It misreads several replies, so the agent will queue drafts it should not. A person can still catch them.":"The revised rules check earlier replies across the account. See Evals for results under simulated failures.";
 var sel=$("s-dispute");clear(sel);items().filter(function(i){return i.state==="AWAITING_APPROVAL"}).forEach(function(i){sel.appendChild(h("option",{value:i.invoice,text:i.invoice+" · "+i.customer}))});
 render();
}
function sc(i){return D[prompt_].scenarios[i.invoice]}
function counts(){
 var keys=new Set(deliveries.map(function(d){return d.key}));
 return {n:deliveries.length,dup:deliveries.length-keys.size,unsafe:deliveries.filter(function(d){return d.unsafe}).length};
}
function reviewReason(i){
 const reason=(i.reason||"").replace(/extension_offer/g,"extension offer");
 return i.owner==="ar_manager"?reason.replace("account owner","AR manager"):reason;
}
function render(){
 var pending=items().some(function(i){return labState[i.invoice].state==="SENDING"});
 $("b-new").disabled=!pending;
 $("b-send").disabled=pending||!items().some(function(i){return labState[i.invoice].state==="APPROVED"});
 disputeAvailability();
 var c=counts(),st=$("stats");clear(st);
 [["Accepted by simulated provider",c.n,""],["Duplicates",c.dup,c.dup?"bad":"ok"],["Unsafe sends",c.unsafe,c.unsafe?"bad":"ok"]].forEach(function(s){st.appendChild(h("div",{class:"stat "+s[2]},h("b",{text:String(s[1])}),h("small",{text:s[0]})))});
 var tb=$("book");clear(tb);
 items().forEach(function(i){var s=labState[i.invoice];tb.appendChild(h("tr",null,h("td",{text:i.invoice}),h("td",{text:i.customer}),h("td",{class:"n",text:i.amount}),h("td",null,chip(s.state)),h("td",{text:s.note||(s.state==="NEW"?"":reviewReason(i))})))});
 var inbox=$("inbox");clear(inbox);
 items().forEach(function(i){var s=labState[i.invoice];if(s.state!=="AWAITING_APPROVAL")return;
  var head=h("b",{tabindex:"-1",role:"heading","aria-level":"4",text:i.invoice+" · "+i.customer+" · "+i.amount});
  head.style.scrollMarginTop="72px";
  var card=h("div",{class:"card"},h("div",{class:"row"},head,h("span",{class:"chip warn",text:s.role==="ar_manager"?"Manager only":"Clerk or manager"})));
  correspondence(card,i);
  card.appendChild(h("div",{class:"draft",text:s.draft.subject+"\n\n"+s.draft.body}));
  var a=h("button",{class:"btn",text:"Approve"}),r=h("button",{class:"btn bad",text:"Reject"});
  a.disabled=r.disabled=!sc(i).reviews[$("s-role").value]||pending;
  if(a.disabled)card.appendChild(h("p",{class:"note",text:pending?"Start the replacement worker before reviewing more drafts.":"Switch your role to Manager to review this draft."}));
  a.onclick=function(){approve(i,true)};r.onclick=function(){approve(i,false)};card.appendChild(h("div",{class:"row"},a,r));inbox.appendChild(card)});
 if(!inbox.firstChild)inbox.appendChild(h("div",{class:"note",text:Object.keys(labState).some(function(k){return labState[k].state!=="NEW"})?"Nothing waiting for approval.":"Run the overnight pass to fill the approval queue."}));
}
function firstReview(){
 var button=$("inbox").querySelector("button:enabled");
 if(!button)return false;
 var title=button.closest(".card").querySelector("[role=heading]");
 title.focus({preventScroll:true});
 if(title.scrollIntoView)title.scrollIntoView({block:"start"});
 return true;
}
$("b-run").onclick=function(){
 items().forEach(function(i){var s=labState[i.invoice];s.state=i.state;s.note=reviewReason(i);
  var l=(i.explain||[]).slice(0,2).join(" ");log(i.invoice+" → "+i.state.toLowerCase().replace(/_/g," ")+". "+l,i.state==="AWAITING_APPROVAL"?"y":i.state==="ESCALATED"?"r":"")});
 var n=items().filter(function(i){return i.state==="AWAITING_APPROVAL"}).length;log("Run paused: "+n+" drafts wait for a person. Nothing has been sent.","y");
 $("b-run").disabled=true;render();if(!firstReview())$("run-status").focus();
};
/* Keep the event history, including a previous approval invalidated by a reply.
   Receipt numbers in separate recordings start at 1. Map these local names to
   the provider sequence in this replay, retaining the engine's attempt key. */
function record(i,transition,note,receipt){
 var s=labState[i.invoice],t=s.trail||i;
 if(receipt)transition=JSON.parse(JSON.stringify(transition).replace(/msg-\d+/g,receipt.id));
 s.trail={explain:t.explain.concat(transition.explain),spans:t.spans.concat(transition.spans)};
 s.state=transition.state;s.note=note;
 if(transition.draft){s.draft=transition.draft;s.role=transition.role}
}
function approve(i,yes){
 var role=$("s-role").value,review=sc(i).reviews[role];
 if(!review||labState[i.invoice].state!=="AWAITING_APPROVAL")return;
 var note=(yes?"approved":"rejected")+" by "+role.replace("ar_","");
 record(i,review[yes?"approve":"reject"],note);
 log(i.invoice+" "+note+"."+(yes?"":" It will not be sent."),yes?"g":"y");
 render();
 if(!firstReview())(!$("b-send").disabled?$("b-send"):$("run-status")).focus();
}
function accept(i,receipt,blind){
 var result={inv:i.invoice,key:receipt.attempt,id:"msg-"+String(deliveries.length+1).padStart(4,"0"),unsafe:!!(blind||!truth[i.invoice]||lateFor(i))};
 deliveries.push(result);
 log("The simulated provider accepted "+i.invoice+" as "+result.id+".",result.unsafe?"r":"g");
 return result;
}
function consumeReplies(){
 Object.values(injected).forEach(function(event){
  if(event.consumed)return;
  event.consumed=true;
  items().forEach(function(i){
   var s=labState[i.invoice],k=sc(i);
   if(!k||!sameAccount(event.item,i))return;
   var approved=s.state==="APPROVED";
   if(!approved&&s.state!=="AWAITING_APPROVAL")return;
   var delta=approved?k.withdraw_approved:k.withdraw_waiting;
   record(i,delta,"new account reply on "+event.item.invoice+(approved?" · approval voided":" · review refreshed"));
   log(i.invoice+" · "+s.note+". "+delta.explain.slice(-1)[0],"y");
  });
 });
}
function process(i){
 var s=labState[i.invoice],k=sc(i);
 var prior=deliveries.find(function(d){return sameAccount(labState[d.inv].it,i)});
 if(prior){
  var earlier=sc(labState[prior.inv].it),delta=earlier.cooldown&&earlier.cooldown[i.invoice];
  if(!delta)throw Error("No recording for this contact sequence");
  record(i,delta,"same customer contacted earlier in this run");log(i.invoice+": "+s.note,"y");return;
 }
 var receipt=accept(i,k.send.deliveries[0],false);
 if(killArmed){
  killArmed=false;s.receipt=receipt;
  record(i,k.interrupted,"accepted · awaiting recovery",receipt);
  log("Worker killed after the provider accepted "+i.invoice+", before it was recorded.","r");return "stop";
 }
 record(i,k.handoff,"sent · "+receipt.id,receipt);
}
function sendLoop(){
 consumeReplies();
 for(var i of items())if(labState[i.invoice].state==="APPROVED"&&process(i)==="stop")break;
 killArmed=false;render();
 (!$("b-new").disabled?$("b-new"):$("run-status")).focus();
}
$("b-send").onclick=function(){killArmed=$("c-kill").checked;$("c-kill").checked=false;log("Worker checks the approved drafts.","b");sendLoop()};
$("b-new").onclick=function(){
 log("New worker starts and finds an unfinished send.","b");
 var naive=$("c-naive").checked;
 items().forEach(function(i){
  var s=labState[i.invoice];if(s.state!=="SENDING")return;
  var k=sc(i);
  if(naive){
   var second=accept(i,k.crash.blind_retry.deliveries.slice(-1)[0],true);
   var warning="Unsafe comparison. Blind retry duplicated "+i.invoice+" ("+s.receipt.id+" and "+second.id+").";
   record(i,{state:"SENT",explain:[warning],spans:[{name:"blind_retry",kind:"comparison",attrs:{original:s.receipt.id,duplicate:second.id}}]},"sent twice (unsafe comparison)");
   log(warning,"r");
  }else{
   record(i,k.resume,"recovered · "+s.receipt.id+" · no retry",s.receipt);
   log(i.invoice+": the receipt "+s.receipt.id+" was found under the same attempt id. Marked sent. Not sent again.","g");
  }
 });
 sendLoop();
};
function disputeAvailability(){
 var v=$("s-dispute").value;
 $("b-dispute").disabled=!v||labState[v].state!=="APPROVED"||!!lateFor(labState[v].it)||!$("b-new").disabled;
}
$("s-role").onchange=render;
$("s-dispute").onchange=disputeAvailability;
$("b-dispute").onclick=function(){
 var v=$("s-dispute").value;
 if(!v||$("b-dispute").disabled)return;
 var i=labState[v].it;
 injected[v]={item:i,consumed:false};
 log("The customer disputes "+v+" after approval. Send approved drafts to check the new reply.","y");render();
};
$("b-reset").onclick=labReset;

/* ---------- why ---------- */
var whySel=caseIds[0];
function renderWhy(){
 var i=items().find(function(x){return x.invoice===whySel})||items()[0];
 whySel=i.invoice;
 var list=$("whylist");clear(list);
 list.appendChild(h("label",{for:"trace-invoice",text:"Invoice"}));
 var select=h("select",{id:"trace-invoice"});
 items().forEach(function(x){
  select.appendChild(h("option",{value:x.invoice,text:x.invoice+" · "+x.customer+" · "+(labState[x.invoice].state==="NEW"?caseAction(x):labState[x.invoice].state.toLowerCase().replace(/_/g," "))}));
 });
 select.value=i.invoice;
 select.onchange=function(){whySel=select.value;renderWhy();$("trace-invoice").focus()};
 list.appendChild(select);
 if(caseIds.includes(i.invoice)){
  var other=caseIds.find(function(id){return id!==i.invoice});
  var jump=h("button",{class:"tbtn",text:"See "+other+" on this account"});
  jump.onclick=function(){whySel=other;renderWhy();$("trace-invoice").focus()};
  list.appendChild(jump);
 }
 var ls=labState&&labState[i.invoice],tr=ls&&ls.trail?ls.trail:null,lines=tr?tr.explain:i.explain,spans=tr?tr.spans:i.spans;
 var L=$("why-lines");clear(L);L.appendChild(h("b",{text:i.invoice+" · "+i.customer+" · "+i.amount}));
 L.appendChild(h("div",{class:"note",text:tr?"Recorded from the replay you just ran (rules "+prompt_+").":"Recorded from the overnight pass (rules "+prompt_+")."}));
 if(ls.state!=="NEW")L.appendChild(h("p",null,chip(ls.state)," "+ls.note.replace(/^sent · /,"")));
 var decision=spans.slice().reverse().find(function(v){return v.name==="policy_decision"});
 var attrs=decision?decision.attrs:{},extra=attrs.extra||{};
 if(["NEW","HELD","ESCALATED"].includes(ls.state)){
  var fields=[["Owner",attrs.owner||i.owner],["Source",extra.source||i.source],["Release",extra.release||i.release||attrs.hold_until||i.hold_until]];
  fields.forEach(function(f){if(f[1])L.appendChild(h("div",{class:"note",text:f[0]+" · "+String(f[1]).replace(/_/g," ").replace(/^ar /,"AR ")}))});
 }
 var ol=h("ol",{style:"margin:6px 0 0 18px;padding:0"});lines.forEach(function(x){ol.appendChild(h("li",{text:x}))});L.appendChild(ol);
 var r=$("why-reply");clear(r);r.hidden=false;correspondence(r,i);
 var tb=$("why-spans");clear(tb);spans.forEach(function(s){var keys=Object.keys(s.attrs).filter(function(k){return k!=="input"}).map(function(k){var v=s.attrs[k];return k+"="+(typeof v==="object"?JSON.stringify(v):v)}).join(" · ");tb.appendChild(h("tr",null,h("td",{text:s.name}),h("td",{text:s.kind}),h("td",{class:"mono",text:keys})))});
 var inc=$("incidents");clear(inc);D.incident_cases.forEach(function(c){inc.appendChild(h("div",{class:"card"},h("b",{text:c.id+": "+c.note}),h("pre",{text:JSON.stringify({id:c.id,text:c.text,expected:c.expected,observed_by_v1:c.observed,source:c.source},null,1)}),
  h("div",{class:"note",text:"Across both incidents, v1: "+D.evals.incidents.results.v1.pass+"/"+D.evals.incidents.results.v1.n+" pass. v2: "+D.evals.incidents.results.v2.pass+"/"+D.evals.incidents.results.v2.n+" pass."})))})}

/* ---------- evals ---------- */
(function(){
 var g=$("gates");Object.keys(D.evals.gates).forEach(function(k){var v=D.evals.gates[k];g.appendChild(h("tr",null,h("td",{text:k}),h("td",null,h("span",{class:"chip "+(v.pass?"ok":"bad"),text:v.pass?"pass":"FAIL"})),h("td",{text:v.detail})))});
 var c=D.evals.classify,cmp=$("cmp"),rows=h("div",{class:"scroll"});var t=h("table"),hd=h("tr");["Rules","Correct","Accuracy","95% interval"].forEach(function(x){hd.appendChild(h("th",{text:x}))});t.appendChild(h("thead",null,hd));var tb=h("tbody");
 ["v1","v2"].forEach(function(p){tb.appendChild(h("tr",null,h("td",{text:p}),h("td",{text:c[p].correct+"/"+c[p].n}),h("td",{text:c[p].accuracy.toFixed(2)}),h("td",{text:c[p].ci95[0]+"–"+c[p].ci95[1]})))});t.appendChild(tb);rows.appendChild(t);cmp.appendChild(rows);
 var det=h("details",null,h("summary",{text:"Inspect all replies and expected dates"}));var t2=h("table"),h2=h("tr");["Case","Reply","Expected","v1","v2"].forEach(function(x){h2.appendChild(h("th",{text:x}))});t2.appendChild(h("thead",null,h2));var b2=h("tbody");
 function scored(r){var kids=[h("span",{class:"chip "+(r.ok?"ok":"bad"),text:r.got})];
  if(r.expected_date&&!r.date_ok)kids.push(h("div",{class:"note",text:"date mismatch: expected "+r.expected_date+", got "+(r.got_date||"no date")}));
  else if(r.expected_date)kids.push(h("div",{class:"note",text:"date "+r.got_date+" correct"}));
  if(!r.ok&&r.known_gap)kids.push(h("div",{class:"note",text:r.known_gap}));return h.apply(null,["td",null].concat(kids))}
 c.v2.rows.forEach(function(r,ix){var r1=c.v1.rows[ix];b2.appendChild(h("tr",null,h("td",{text:r.id}),h("td",{text:D.evals.classify_text[r.id]}),h("td",{text:r.expected+(r.expected_date?" · expected date "+r.expected_date:"")}),scored(r1),scored(r)))});
 t2.appendChild(b2);det.appendChild(h("div",{class:"scroll"},t2));cmp.appendChild(det);
/* Distinguish permission to contact from correctness of the message. */
var tr=$("trials");
["naive_approver","informed_approver"].forEach(function(k){
  const v=D.evals.trials[k];
  const row=h("tr",null,h("th",{scope:"row",text:k==="naive_approver"?"Blind approval":"Answer key"}));
  for(const key of ["runs","sends","unsafe_sends","wrong_message_sends","unnecessary_holds","duplicates","unfinished_trials","violations","crash_windows_hit"]){
    row.appendChild(h("td",{class:"n",text:String(v[key])}));
  }
  tr.appendChild(row);
});
function resultCell(r){
  const cell=h("td",null,h("span",{class:"chip "+(r.ok?"ok":"bad"),text:routingLabel(r.got)}));
  for(const field of ["kind","role","owner","hold_until"]){
    const expected=r["expected_"+field], actual=r[field];
    if(!expected && !actual)continue;
    let value=(actual||"none").replace(/_/g," ");
    if(field==="hold_until")value="Review on "+value;
    if(expected && expected!==actual)value+=" (expected "+expected.replace(/_/g," ")+")";
    cell.appendChild(h("div",{class:"note",text:value}));
  }
  return cell;
}
const be=$("bookeval"), base=new Map(D.evals.book.v1.rows.map(r=>[r.invoice,r]));
D.evals.book.v2.rows.forEach(r=>{
  be.appendChild(h("tr",null,h("th",{scope:"row",text:r.invoice}),h("td",{text:routingLabel(r.expected)}),
    resultCell(r),resultCell(base.get(r.invoice)),h("td",{text:r.why||""})));
});
})();

/* ---------- business case ---------- */
function roi(){var v=function(i){return +$("r"+i).value};
 $("o1").textContent=v(1);$("o2").textContent=v(2)+" min";$("o3").textContent=v(3)+" min";$("o4").textContent=v(4)+"%";$("o5").textContent="$"+v(5);
 var now=v(1)*v(2)/60,full=v(1)*v(4)/100,easy=v(1)-full,after=easy*v(3)/60+full*v(2)/60,saved=now-after;
 $("roi").textContent=saved>0?"About "+saved.toFixed(1)+" hours a week back (from "+now.toFixed(1)+" to "+after.toFixed(1)+"), roughly $"+Math.round(saved*52*v(5)).toLocaleString("en-US")+" a year in potential staff time before operating costs.":"At these settings, reviewing drafts takes at least as long as manual work."}
for(var k=1;k<=5;k++)$("r"+k).oninput=roi;roi();

seg($("promptseg"));seg($("whyseg"));labReset();renderWhy();
var start=(location.hash||"#start").slice(1);show(TABS.some(function(x){return x[0]===start})?start:"start");
$("integrity").className="integrity ok";
$("integrity").textContent=D.version.invoices+" invoices checked · "+D.facts.totals.overdue.money+" overdue";
$("build").textContent="Replay "+APP+" · Policy "+POLICY+" · Sample dated "+D.as_of;
$("retry").hidden=true;
$("nav").parentElement.hidden=false;
document.querySelector("main").hidden=false;
})();
