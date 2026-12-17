(function(){
"use strict";
var D=window.DEMO,$=function(id){return document.getElementById(id)};
function h(tag,attrs){var e=document.createElement(tag);if(attrs)for(var k in attrs){if(k==="class")e.className=attrs[k];else if(k==="text")e.textContent=attrs[k];else e.setAttribute(k,attrs[k])}
 for(var i=2;i<arguments.length;i++){var c=arguments[i];if(c==null)continue;e.appendChild(typeof c==="string"?document.createTextNode(c):c)}return e}
function chip(s){return h("span",{class:"chip "+s,text:s.replace(/_/g," ").toLowerCase()})}
function clear(e){while(e.firstChild)e.removeChild(e.firstChild)}

/* ---------- tabs ---------- */
var TABS=[["start","Start"],["lab","Run it"],["why","Trace"],["evals","Evals"],["ops","Operate"]];
function show(t){TABS.forEach(function(x){$("p-"+x[0]).hidden=x[0]!==t});[].forEach.call($("nav").children,function(b){var on=b.dataset.t===t;b.setAttribute("aria-selected",on);b.tabIndex=on?0:-1});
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
   " The second draft asks for "+story.balance+" and needs approval again."));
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
function correspondence(host,i){
 var messages=items().filter(function(other){return other.customer===i.customer&&other.reply});
 if(!messages.length)host.appendChild(h("div",{class:"note",text:"No reply to this invoice."}));
 messages.forEach(function(other){
  var label=other.invoice===i.invoice?"Reply on this invoice":"Same customer · reply on "+other.invoice;
  host.appendChild(h("div",{class:"reply"},h("b",{class:"note",text:label+" (masked)"}),h("div",{text:other.reply})));
 });
}

/* ---------- lab ---------- */
function log(msg,cls){$("run-status").textContent=msg;var l=$("log"),d=h("div",{class:cls||"",text:msg});l.appendChild(d);l.scrollTop=l.scrollHeight}
function labReset(){
 labState={};items().forEach(function(i){labState[i.invoice]={state:"NEW",note:"",it:i,trail:null}});deliveries=[];killArmed=false;injected={};
 clear($("log"));log("Ready. Rules "+prompt_+". "+items().length+" invoices in the book.","b");
 $("b-run").disabled=false;$("b-send").disabled=true;$("b-new").disabled=true;$("c-kill").checked=false;$("c-naive").checked=false;
 $("promptnote").textContent=prompt_==="v1"?"v1 is the keyword baseline. It misreads several replies, so the agent will queue drafts it should not. A person can still catch them.":"v2 is the revised rule set. See Evals for what it still misses.";
 var sel=$("s-dispute");clear(sel);items().filter(function(i){return i.state==="AWAITING_APPROVAL"}).forEach(function(i){sel.appendChild(h("option",{value:i.invoice,text:i.invoice+" · "+i.customer}))});
 render()}
function sc(i){return (D[prompt_].scenarios||{})[i.invoice]}
function counts(){var u={};deliveries.forEach(function(d){u[d.key]=(u[d.key]||0)+1});var uniq=Object.keys(u).length,dup=deliveries.length-uniq;
 var unsafe=deliveries.filter(function(d){return !truth[d.inv]}).length;return{n:deliveries.length,uniq:uniq,dup:dup,unsafe:unsafe}}
function render(){
 var pending=items().some(function(i){return labState[i.invoice].state==="SENDING"});
 $("b-new").disabled=!pending;
 $("b-send").disabled=pending||!items().some(function(i){return labState[i.invoice].state==="APPROVED"});
 disputeAvailability();
 var c=counts(),st=$("stats");clear(st);
 [["Accepted by simulated provider",c.n,""],["Duplicates",c.dup,c.dup?"bad":"ok"],["Unsafe sends",c.unsafe,c.unsafe?"bad":"ok"]].forEach(function(s){st.appendChild(h("div",{class:"stat "+s[2]},h("b",{text:String(s[1])}),h("small",{text:s[0]})))});
 var tb=$("book");clear(tb);
 items().forEach(function(i){var s=labState[i.invoice];tb.appendChild(h("tr",null,h("td",{text:i.invoice}),h("td",{text:i.customer}),h("td",{class:"n",text:i.amount}),h("td",null,chip(s.state)),h("td",{text:s.note||(s.state==="NEW"?"":i.reason||"")})))});
 var inbox=$("inbox");clear(inbox);
 items().forEach(function(i){var s=labState[i.invoice];if(s.state!=="AWAITING_APPROVAL")return;
  var card=h("div",{class:"card"},h("div",{class:"row"},h("b",{text:i.invoice+" · "+i.customer+" · "+i.amount}),h("span",{class:"chip warn",text:"needs "+(i.role==="ar_manager"?"manager":"clerk")})));
  correspondence(card,i);
  card.appendChild(h("div",{class:"draft",text:i.draft.subject+"\n\n"+i.draft.body}));
  var a=h("button",{class:"btn",text:"Approve"}),r=h("button",{class:"btn bad",text:"Reject"});
  a.disabled=r.disabled=i.role==="ar_manager"&&$("s-role").value!=="ar_manager";
  if(a.disabled)card.appendChild(h("p",{class:"note",text:"Switch your role to Manager to review this draft."}));
  a.onclick=function(){approve(i,true)};r.onclick=function(){approve(i,false)};card.appendChild(h("div",{class:"row"},a,r));inbox.appendChild(card)});
 if(!inbox.firstChild)inbox.appendChild(h("div",{class:"note",text:labState&&Object.keys(labState).some(function(k){return labState[k].state!=="NEW"})?"Nothing waiting for approval.":"Run the overnight pass to fill the approval queue."}));
}
$("b-run").onclick=function(){
 items().forEach(function(i){var s=labState[i.invoice];s.state=i.state;s.note=i.reason||""
  var l=(i.explain||[]).slice(0,2).join(" ");log(i.invoice+" → "+i.state.toLowerCase().replace(/_/g," ")+". "+l,i.state==="AWAITING_APPROVAL"?"y":i.state==="ESCALATED"?"r":"")});
 var n=items().filter(function(i){return i.state==="AWAITING_APPROVAL"}).length;log("Run paused: "+n+" drafts wait for a person. Nothing has been sent.","y");
 $("b-run").disabled=true;render();$("b-run").disabled?$("run-status").focus():0};
function approve(i,yes){
 var role=$("s-role").value,s=labState[i.invoice];
 if(i.role==="ar_manager"&&role!=="ar_manager"){log("403 "+i.invoice+": a clerk cannot decide this draft (needs a manager).","r");return}
 if(yes){s.state="APPROVED";s.note="approved as "+role.replace("ar_","");log(i.invoice+" approved by "+role.replace("ar_","")+".","g")}
 else{s.state="REJECTED";s.note="rejected by a person";log(i.invoice+" rejected. It will not be sent.","y")}
 render();
 /* The card that held focus is gone: move focus to the next useful control and announce the result in the status line. */
 var next=$("inbox").querySelector("button:not([disabled])");(next&&yes?next:(!$("b-send").disabled?$("b-send"):$("run-status"))).focus()}
function accept(i,receipt){deliveries.push({inv:i.invoice,key:receipt.attempt,id:receipt.gateway_id});log("The simulated provider accepted "+i.invoice+" as "+receipt.gateway_id+".","g")}
function applyStates(r,except){items().forEach(function(o){if(o.invoice===except)return;var s=labState[o.invoice];
 if((s.state==="AWAITING_APPROVAL"||s.state==="APPROVED")&&r.states[o.invoice]&&r.states[o.invoice]!==s.state){s.state=r.states[o.invoice];s.note="changed by the dispute on "+except+" (same customer)"}})}
function process(i){
 var s=labState[i.invoice],k=sc(i);if(!k){s.state="HELD";s.note="no recorded scenario for this draft";return false}
 if(injected[i.invoice]){var d=k.dispute;s.state=d.state;s.note="customer wrote after approval; approval voided";s.trail=d;
  log("Send gate: "+i.invoice+" — "+d.explain.slice(-2).join(" "),"y");applyStates(d,i.invoice);return false}
 var prior=deliveries.map(function(d){return labState[d.inv].it}).filter(function(o){return o.customer===i.customer});
 if(prior.length){var t=sc(prior[0])&&sc(prior[0]).then&&sc(prior[0]).then[i.invoice];
  if(t){s.state=t.state;s.note="same customer contacted earlier in this run";s.trail=t;log(i.invoice+": "+t.explain.slice(-1)[0],"y");return false}}
 if(killArmed){killArmed=false;var c=k.crash.after_crash;s.state=c.state;s.trail=c;accept(i,c.deliveries[0]);
  log("Worker killed after the provider accepted "+i.invoice+", before it was recorded.","r");return "stop"}
 s.state=k.send.state;s.note="sent";s.trail=k.send;accept(i,k.send.deliveries[0]);return true}
function sendLoop(){
 var stop=false;
 items().forEach(function(i){var s=labState[i.invoice];if(stop||s.state!=="APPROVED")return;if(process(i)==="stop")stop=true});
 render()}
$("b-send").onclick=function(){killArmed=$("c-kill").checked;$("c-kill").checked=false;log("Worker resumes and sends approved drafts.","b");sendLoop()};
$("b-new").onclick=function(){
 log("New worker starts and finds an unfinished send.","b");
 var naive=$("c-naive").checked;
 items().forEach(function(i){var s=labState[i.invoice];if(s.state!=="SENDING")return;var c=sc(i).crash;
  if(naive){var b=c.blind_retry.deliveries.slice(-1)[0];s.state="SENT";s.note="sent twice (unsafe comparison)";s.trail=null;
   deliveries.push({inv:i.invoice,key:b.attempt,id:b.gateway_id});log("Duplicate: a retry without looking up the attempt delivered "+i.invoice+" again.","r")}
  else{s.state=c.recovered.state;s.note="recovered: receipt found under the same attempt id; not re-sent";s.trail=c.recovered;
   log(i.invoice+": the receipt "+c.recovered.deliveries[0].gateway_id+" was found under the same attempt id. Marked sent. Not sent again.","g")}});
 sendLoop();$("b-new").disabled=true;render()};
function disputeAvailability(){
 var v=$("s-dispute").value;
 $("b-dispute").disabled=!v||labState[v].state!=="APPROVED"||!!injected[v];
}
$("s-role").onchange=render;
$("s-dispute").onchange=disputeAvailability;
$("b-dispute").onclick=function(){
 var v=$("s-dispute").value;
 if(!v||labState[v].state!=="APPROVED")return;
 injected[v]=true;
 log("The customer disputes "+v+" after approval. Send approved drafts to see what the worker does.","y");render();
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
  select.appendChild(h("option",{value:x.invoice,text:x.invoice+" · "+x.customer+" · "+caseAction(x)}));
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
 var det=h("details",null,h("summary",{text:"Every case, with the misses of v2 left visible"}));var t2=h("table"),h2=h("tr");["Case","Reply","Expected","v1","v2"].forEach(function(x){h2.appendChild(h("th",{text:x}))});t2.appendChild(h("thead",null,h2));var b2=h("tbody");
 function scored(r){var kids=[h("span",{class:"chip "+(r.ok?"ok":"bad"),text:r.got})];
  if(r.expected_date&&!r.date_ok)kids.push(h("div",{class:"note",text:"date mismatch: expected "+r.expected_date+", got "+(r.got_date||"no date")}));
  else if(r.expected_date)kids.push(h("div",{class:"note",text:"date "+r.got_date+" correct"}));
  if(r.known_gap)kids.push(h("div",{class:"note",text:r.known_gap}));return h.apply(null,["td",null].concat(kids))}
 c.v2.rows.forEach(function(r,ix){var r1=c.v1.rows[ix];b2.appendChild(h("tr",null,h("td",{text:r.id}),h("td",{text:D.evals.classify_text[r.id]}),h("td",{text:r.expected+(r.expected_date?" · expected date "+r.expected_date:"")}),scored(r1),scored(r)))});
 t2.appendChild(b2);det.appendChild(h("div",{class:"scroll"},t2));cmp.appendChild(det);
 var tr=$("trials");["naive_approver","informed_approver"].forEach(function(k){var v=D.evals.trials[k];tr.appendChild(h("tr",null,h("td",{text:k==="naive_approver"?"Blind simulator (approves everything)":"Answer-key simulator (diagnostic upper bound)"}),h("td",{class:"n",text:v.runs}),h("td",{class:"n",text:v.sends}),h("td",{class:"n",text:v.crash_windows_hit}),h("td",{class:"n",text:v.unfinished_trials}),h("td",{class:"n",text:v.violations}),h("td",{class:"n",text:v.duplicates}),h("td",{class:"n",text:v.unsafe_sends}),h("td",{text:(v.unsafe_rate*100).toFixed(2)+"% ("+(v.unsafe_ci95[0]*100).toFixed(2)+"–"+(v.unsafe_ci95[1]*100).toFixed(2)+"%)"}),h("td",{class:"n",text:v.unnecessary_holds})))});
 var be=$("bookeval");D.evals.book.v2.rows.forEach(function(r,ix){var r1=D.evals.book.v1.rows[ix];be.appendChild(h("tr",null,h("td",{text:r.invoice}),h("td",{text:routingLabel(r.expected)}),h("td",null,h("span",{class:"chip "+(r.ok?"ok":"bad"),text:routingLabel(r.got)}),r.expected_hold_until?h("div",{class:"note",text:"hold to "+(r.hold_until||"none")+(r.date_ok?"":" (expected "+r.expected_hold_until+")")}):null),h("td",null,h("span",{class:"chip "+(r1.ok?"ok":"bad"),text:routingLabel(r1.got)}),r1.expected_hold_until?h("div",{class:"note",text:"hold to "+(r1.hold_until||"none")+(r1.date_ok?"":" (expected "+r1.expected_hold_until+")")}):null),h("td",{text:r.why})))})})();

/* ---------- business case ---------- */
function roi(){var v=function(i){return +$("r"+i).value};
 $("o1").textContent=v(1);$("o2").textContent=v(2)+" min";$("o3").textContent=v(3)+" min";$("o4").textContent=v(4)+"%";$("o5").textContent="$"+v(5);
 var now=v(1)*v(2)/60,full=v(1)*v(4)/100,easy=v(1)-full,after=easy*v(3)/60+full*v(2)/60,saved=now-after;
 $("roi").textContent=saved>0?"About "+saved.toFixed(1)+" hours a week back (from "+now.toFixed(1)+" to "+after.toFixed(1)+"), roughly $"+Math.round(saved*52*v(5)).toLocaleString("en-US")+" a year in potential staff time before operating costs.":"At these settings, reviewing drafts takes at least as long as manual work."}
for(var k=1;k<=5;k++)$("r"+k).oninput=roi;roi();

/* Never show a green status when the script and the generated data come from different builds. */
var APP="1.0.0";
(function(){var v=D.version,bad=[],t=D.facts.totals;
 if(v.app!==APP)bad.push("script "+APP+" but data "+v.app);
 if(v.fixture_date!==D.as_of)bad.push("fixture date "+v.fixture_date+" vs "+D.as_of);
 if(D.v2.items.length!==v.invoices||D.v1.items.length!==v.invoices)bad.push("invoice count");
 var sum={AWAITING_APPROVAL:0,HELD:0,ESCALATED:0};D.v2.items.forEach(function(i){if(i.state in sum)sum[i.state]+=Math.floor(i.amount_cents/100)});
 if(sum.AWAITING_APPROVAL!==t.drafts.dollars||sum.HELD!==t.holds.dollars||sum.ESCALATED!==t.escalations.dollars)bad.push("book totals");
 if(sum.AWAITING_APPROVAL+sum.HELD+sum.ESCALATED!==t.overdue.dollars)bad.push("overdue total");
 var e=$("integrity");e.className=bad.length?"integrity bad":"integrity ok";
 e.textContent=bad.length?"Data mismatch ("+bad.join("; ")+"). Do not trust this page.":"Checks agree: script "+APP+", policy "+v.policy+", fixture "+v.fixture_date+", "+v.invoices+" invoices, "+t.overdue.money+" overdue reconciled.";
 })();
seg($("promptseg"));seg($("whyseg"));labReset();renderWhy();
var start=(location.hash||"#start").slice(1);show(TABS.some(function(x){return x[0]===start})?start:"start");
})();
