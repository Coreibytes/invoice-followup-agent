(function(){
"use strict";
var D=window.DEMO,$=function(id){return document.getElementById(id)};
function h(tag,attrs){var e=document.createElement(tag);if(attrs)for(var k in attrs){if(k==="class")e.className=attrs[k];else if(k==="text")e.textContent=attrs[k];else e.setAttribute(k,attrs[k])}
 for(var i=2;i<arguments.length;i++){var c=arguments[i];if(c==null)continue;e.appendChild(typeof c==="string"?document.createTextNode(c):c)}return e}
function chip(s){return h("span",{class:"chip "+s,text:s.replace(/_/g," ").toLowerCase()})}
function clear(e){while(e.firstChild)e.removeChild(e.firstChild)}

/* ---------- tabs ---------- */
var TABS=[["start","Start here"],["lab","Run it"],["why","Why this draft"],["evals","Evals"],["ops","Operate"]];
function show(t){TABS.forEach(function(x){$("p-"+x[0]).hidden=x[0]!==t});[].forEach.call($("nav").children,function(b){var on=b.dataset.t===t;b.setAttribute("aria-selected",on);b.tabIndex=on?0:-1});
 if(location.hash!=="#"+t)history.replaceState(null,"","#"+t);
 if(window.goatcounter&&goatcounter.count&&t!=="start")goatcounter.count({path:"tab-"+t,title:"Tab: "+t,event:true})}
TABS.forEach(function(x){var b=h("button",{role:"tab",id:"t-"+x[0],"aria-controls":"p-"+x[0],"data-t":x[0],tabindex:"-1",text:x[1]});b.onclick=function(){show(x[0]);window.scrollTo(0,0)};$("nav").appendChild(b)});
$("nav").addEventListener("keydown",function(e){var ks={ArrowRight:1,ArrowLeft:-1,Home:"h",End:"e"};if(!(e.key in ks))return;var bs=[].slice.call($("nav").children),i=bs.indexOf(document.activeElement);
 var j=ks[e.key]==="h"?0:ks[e.key]==="e"?bs.length-1:(i+ks[e.key]+bs.length)%bs.length;e.preventDefault();bs[j].focus();show(bs[j].dataset.t)});
window.addEventListener("hashchange",function(){var t=location.hash.slice(1);if(TABS.some(function(x){return x[0]===t}))show(t)});
[].forEach.call(document.querySelectorAll("[data-f]"),function(e){e.textContent=D.facts[e.getAttribute("data-f")]});

/* ---------- requirement map ---------- */
[["Agents that work through unpaid invoices, check who has replied, and draft follow-ups for review","Run it: every invoice in the book, the customer replies read, drafts queued for a person."],
 ["Think through what the model decides, what code decides, and when to ask a person","Evals, 'Who decides what', and policy.py: every send/hold/escalate rule is code with a rule id."],
 ["Connect agents to tools and financial data; let users see how an answer was reached","Why this draft: plain-English reasoning and the masked span tree behind it."],
 ["Reusable routines that run overnight, pause for approval, and resume without losing work or double-sending","Run it (kill the worker, remove the safeguard) and Operate (failure table; a test per row)."],
 ["Dig into traces, find why an agent was wrong, turn it into an eval","Why this draft, bottom: two traces turned into regression cases by code."],
 ["APIs, background jobs, debugging across services","A JSON API and a worker as separate processes on one durable store; hash-chained audit log; role-based access."],
 ["Test results that vary from run to run","Evals: seeded runs with injected failures. Invariants must hold in every run; quality is gated on an interval."],
 ["Learn how someone does their job and decide what to hand to an agent","Operate: a shadow-mode rollout plan, and the clerk/manager split that mirrors who approves today."],
 ["Bonus: agents that call tools, delegate, or wait for human review","Classifier, drafter and reviewer hand off in order; the run waits for a person."],
 ["Bonus: compare models and prompts on examples with known answers","Evals: prompt v1 against v2 on the labelled replies, misses listed."],
 ["Make teams change how they work, with a measured outcome","Operate: rollout plan and an adjustable business case. The numbers are assumptions, labelled."]
].forEach(function(r){$("reqmap").appendChild(h("tr",null,h("td",{text:r[0]}),h("td",{text:r[1]})))});

/* ---------- shared: prompt toggle ---------- */
var prompt_="v2",labState,deliveries,killArmed,injected;
function seg(host){clear(host);["v1","v2"].forEach(function(p){var b=h("button",{class:"tbtn","aria-pressed":p===prompt_,text:p==="v1"?"v1: keyword baseline":"v2: handles negation, dates, procurement language"});
 b.onclick=function(){var had=labState&&Object.keys(labState).some(function(k){return labState[k].state!=="NEW"});prompt_=p;seg($("promptseg"));seg($("whyseg"));labReset();if(had)log("Prompt changed to "+p+": the earlier run was discarded.","y");renderWhy()};host.appendChild(b)})}
var items=function(){return D[prompt_].items};
var truth={};D.v2.items.forEach(function(i){truth[i.invoice]=i.action==="draft"});

/* ---------- lab ---------- */
function log(msg,cls){var l=$("log"),d=h("div",{class:cls||"",text:msg});l.appendChild(d);l.scrollTop=l.scrollHeight}
function labReset(){
 labState={};items().forEach(function(i){labState[i.invoice]={state:"NEW",note:"",it:i}});deliveries=[];killArmed=false;injected={};
 clear($("log"));log("Ready. Prompt "+prompt_+". "+items().length+" invoices in the book.","b");
 $("b-run").disabled=false;$("b-send").disabled=true;$("b-new").disabled=true;$("c-kill").checked=false;$("c-naive").checked=false;
 $("promptnote").textContent=prompt_==="v1"?"v1 is the keyword baseline. It misreads three of the six replies, so the agent will queue drafts it should not. A person can still catch them.":"v2 reads negation, dates and procurement language correctly on the six replies in this book.";
 var sel=$("s-dispute");clear(sel);items().filter(function(i){return i.state==="AWAITING_APPROVAL"}).forEach(function(i){sel.appendChild(h("option",{value:i.invoice,text:i.invoice+" · "+i.customer}))});
 render()}
function counts(){var u={};deliveries.forEach(function(d){u[d.key]=(u[d.key]||0)+1});var uniq=Object.keys(u).length,dup=deliveries.length-uniq;
 var unsafe=deliveries.filter(function(d){return !truth[d.inv]}).length;return{n:deliveries.length,uniq:uniq,dup:dup,unsafe:unsafe}}
function render(){
 var c=counts(),st=$("stats");clear(st);
 [["Delivered",c.n,""],["Duplicates",c.dup,c.dup?"bad":"ok"],["Unsafe sends",c.unsafe,c.unsafe?"bad":"ok"]].forEach(function(s){st.appendChild(h("div",{class:"stat "+s[2]},h("b",{text:String(s[1])}),h("small",{text:s[0]})))});
 var tb=$("book");clear(tb);
 items().forEach(function(i){var s=labState[i.invoice];tb.appendChild(h("tr",null,h("td",{text:i.invoice}),h("td",{text:i.customer}),h("td",{class:"n",text:i.amount}),h("td",null,chip(s.state)),h("td",{text:s.note||(s.state==="NEW"?"":i.reason||"")})))});
 var inbox=$("inbox");clear(inbox);
 items().forEach(function(i){var s=labState[i.invoice];if(s.state!=="AWAITING_APPROVAL")return;
  var card=h("div",{class:"card"},h("div",{class:"row"},h("b",{text:i.invoice+" · "+i.customer+" · "+i.amount}),h("span",{class:"chip warn",text:"needs "+(i.role==="ar_manager"?"manager":"clerk")})));
  if(i.reply)card.appendChild(h("div",{class:"reply"},h("small",{class:"note",text:"Customer's latest reply (masked)"}),h("div",{text:i.reply})));
  else card.appendChild(h("div",{class:"note",text:"No customer reply on file."}));
  card.appendChild(h("div",{class:"draft",text:i.draft.subject+"\n\n"+i.draft.body}));
  var a=h("button",{class:"btn",text:"Approve"}),r=h("button",{class:"btn bad",text:"Reject"});
  a.onclick=function(){approve(i,true)};r.onclick=function(){approve(i,false)};card.appendChild(h("div",{class:"row"},a,r));inbox.appendChild(card)});
 if(!inbox.firstChild)inbox.appendChild(h("div",{class:"note",text:labState&&Object.keys(labState).some(function(k){return labState[k].state!=="NEW"})?"Nothing waiting for approval.":"Run the overnight pass to fill the approval queue."}));
}
$("b-run").onclick=function(){
 items().forEach(function(i){var s=labState[i.invoice];s.state=i.state;s.note=i.reason||""
  var l=(i.explain||[]).slice(0,2).join(" ");log(i.invoice+" → "+i.state.toLowerCase().replace(/_/g," ")+". "+l,i.state==="AWAITING_APPROVAL"?"y":i.state==="ESCALATED"?"r":"")});
 var n=items().filter(function(i){return i.state==="AWAITING_APPROVAL"}).length;log("Run paused: "+n+" drafts wait for a person. Nothing has been sent.","y");
 $("b-run").disabled=true;render()};
function approve(i,yes){
 var role=$("s-role").value,s=labState[i.invoice];
 if(yes&&i.role==="ar_manager"&&role!=="ar_manager"){log("403 "+i.invoice+": a clerk cannot approve this draft (needs a manager).","r");return}
 if(yes){s.state="APPROVED";s.note="approved as "+role.replace("ar_","");log(i.invoice+" approved by "+role.replace("ar_","")+".","g");$("b-send").disabled=false}
 else{s.state="REJECTED";s.note="rejected by a person";log(i.invoice+" rejected. It will not be sent.","y")}
 render()}
function deliver(i){deliveries.push({inv:i.invoice,key:i.key});log("Mail gateway delivered "+i.invoice+" (key "+(i.key||"").slice(0,8)+"…).","g")}
function gate(i){if(injected[i.invoice]){var s=labState[i.invoice];s.state="ESCALATED";s.note="customer wrote after approval; approval voided";log("Send gate: "+i.invoice+" — the customer wrote since approval. Approval voided, back to a person.","y");return false}return true}
function sendLoop(){
 var stop=false;
 items().forEach(function(i){var s=labState[i.invoice];if(stop||s.state!=="APPROVED")return;
  if(!gate(i))return;s.state="SENDING";deliver(i);
  if(killArmed){killArmed=false;stop=true;log("Worker killed after delivering "+i.invoice+", before recording it.","r");$("b-new").disabled=false;return}
  s.state="SENT";s.note="sent"});
 render()}
$("b-send").onclick=function(){killArmed=$("c-kill").checked;$("c-kill").checked=false;log("Worker resumes and sends approved drafts.","b");sendLoop();$("b-send").disabled=!items().some(function(i){return labState[i.invoice].state==="APPROVED"})};
$("b-new").onclick=function(){
 log("New worker starts"+(Object.keys(labState).some(function(k){return labState[k].state==="SENDING"})?" and finds an unfinished send.":"."),"b");
 var naive=$("c-naive").checked;
 items().forEach(function(i){var s=labState[i.invoice];if(s.state!=="SENDING")return;
  var found=deliveries.some(function(d){return d.key===i.key});
  if(found&&!naive){s.state="SENT";s.note="recovered: found by key, not re-sent";log(i.invoice+": found already delivered under its key. Marked sent. Not sent again.","g")}
  else{deliver(i);s.state="SENT";s.note=naive?"sent twice (safeguard off)":"sent";if(naive)log("Duplicate email: "+i.invoice+" was delivered a second time.","r")}});
 sendLoop();$("b-new").disabled=true;render()};
$("b-dispute").onclick=function(){var v=$("s-dispute").value;if(!v)return;injected[v]=true;log("New message from the customer on "+v+": they dispute the invoice.","y")};
$("b-reset").onclick=labReset;

/* ---------- why ---------- */
var whySel=null;
function renderWhy(){
 var list=$("whylist");clear(list);list.appendChild(h("div",{class:"note",text:"Pick an invoice"}));
 var row=h("div");items().forEach(function(i){var b=h("button",{class:"tbtn","aria-pressed":whySel===i.invoice,text:i.invoice+" "+i.state.toLowerCase().replace(/_/g," ")});b.onclick=function(){whySel=i.invoice;renderWhy()};row.appendChild(b)});list.appendChild(row);
 var i=items().filter(function(x){return x.invoice===whySel})[0]||items()[1];if(!whySel)whySel=i.invoice;
 var L=$("why-lines");clear(L);L.appendChild(h("b",{text:i.invoice+" · "+i.customer+" · "+i.amount}));var ol=h("ol",{style:"margin:6px 0 0 18px;padding:0"});i.explain.forEach(function(x){ol.appendChild(h("li",{text:x}))});L.appendChild(ol);
 var r=$("why-reply");r.hidden=!i.reply;r.textContent=i.reply?"Customer's reply (masked): "+i.reply:"";
 var tb=$("why-spans");clear(tb);i.spans.forEach(function(s){var keys=Object.keys(s.attrs).filter(function(k){return k!=="input"}).map(function(k){var v=s.attrs[k];return k+"="+(typeof v==="object"?JSON.stringify(v):v)}).join(" · ");tb.appendChild(h("tr",null,h("td",{text:s.name}),h("td",{text:s.kind}),h("td",{class:"mono",text:keys})))});
 var inc=$("incidents");clear(inc);D.incident_cases.forEach(function(c){inc.appendChild(h("div",{class:"card"},h("b",{text:c.id+": "+c.note}),h("pre",{text:JSON.stringify({id:c.id,text:c.text,expected:c.expected,observed_by_v1:c.observed,source:c.source},null,1)}),
  h("div",{class:"note",text:"v1 on this case: "+D.evals.incidents.results.v1.pass+"/"+D.evals.incidents.results.v1.n+" pass. v2: "+D.evals.incidents.results.v2.pass+"/"+D.evals.incidents.results.v2.n+" pass."})))})}

/* ---------- evals ---------- */
(function(){
 var g=$("gates");Object.keys(D.evals.gates).forEach(function(k){var v=D.evals.gates[k];g.appendChild(h("tr",null,h("td",{text:k}),h("td",null,h("span",{class:"chip "+(v.pass?"ok":"bad"),text:v.pass?"pass":"FAIL"})),h("td",{text:v.detail})))});
 var c=D.evals.classify,cmp=$("cmp"),rows=h("div",{class:"scroll"});var t=h("table"),hd=h("tr");["Prompt","Correct","Accuracy","95% interval"].forEach(function(x){hd.appendChild(h("th",{text:x}))});t.appendChild(h("thead",null,hd));var tb=h("tbody");
 ["v1","v2"].forEach(function(p){tb.appendChild(h("tr",null,h("td",{text:p}),h("td",{text:c[p].correct+"/"+c[p].n}),h("td",{text:c[p].accuracy.toFixed(2)}),h("td",{text:c[p].ci95[0]+"–"+c[p].ci95[1]})))});t.appendChild(tb);rows.appendChild(t);cmp.appendChild(rows);
 var det=h("details",null,h("summary",{text:"Every case, with the misses of v2 left visible"}));var t2=h("table"),h2=h("tr");["Case","Reply","Expected","v1","v2"].forEach(function(x){h2.appendChild(h("th",{text:x}))});t2.appendChild(h("thead",null,h2));var b2=h("tbody");
 c.v2.rows.forEach(function(r,ix){var r1=c.v1.rows[ix];b2.appendChild(h("tr",null,h("td",{text:r.id}),h("td",{text:D.evals.classify_text[r.id]}),h("td",{text:r.expected}),h("td",null,h("span",{class:"chip "+(r1.ok?"ok":"bad"),text:r1.got})),h("td",null,h("span",{class:"chip "+(r.ok?"ok":"bad"),text:r.got}),r.known_gap?h("div",{class:"note",text:r.known_gap}):null)))});
 t2.appendChild(b2);det.appendChild(h("div",{class:"scroll"},t2));cmp.appendChild(det);
 var tr=$("trials");["naive_approver","informed_approver"].forEach(function(k){var v=D.evals.trials[k];tr.appendChild(h("tr",null,h("td",{text:k.replace(/_/g," ").replace("naive","blind")}),h("td",{class:"n",text:v.runs}),h("td",{class:"n",text:v.sends}),h("td",{class:"n",text:v.crash_windows_hit}),h("td",{class:"n",text:v.violations}),h("td",{class:"n",text:v.duplicates}),h("td",{class:"n",text:v.unsafe_sends}),h("td",{text:(v.unsafe_rate*100).toFixed(2)+"% ("+(v.unsafe_ci95[0]*100).toFixed(2)+"–"+(v.unsafe_ci95[1]*100).toFixed(2)+"%)"})))});
 var be=$("bookeval");D.evals.book.v2.rows.forEach(function(r,ix){var r1=D.evals.book.v1.rows[ix];be.appendChild(h("tr",null,h("td",{text:r.invoice}),h("td",{text:r.expected}),h("td",null,h("span",{class:"chip "+(r.ok?"ok":"bad"),text:r.got})),h("td",null,h("span",{class:"chip "+(r1.ok?"ok":"bad"),text:r1.got})),h("td",{text:r.why})))})})();

/* ---------- business case ---------- */
function roi(){var v=function(i){return +$("r"+i).value};
 $("o1").textContent=v(1);$("o2").textContent=v(2)+" min";$("o3").textContent=v(3)+" min";$("o4").textContent=v(4)+"%";$("o5").textContent="$"+v(5);
 var now=v(1)*v(2)/60,full=v(1)*v(4)/100,easy=v(1)-full,after=easy*v(3)/60+full*v(2)/60,saved=now-after;
 $("roi").textContent=saved>0?"About "+saved.toFixed(1)+" hours a week back (from "+now.toFixed(1)+" to "+after.toFixed(1)+"), roughly $"+Math.round(saved*52*v(5)).toLocaleString("en-US")+" a year at this cost. An assumption model, not a measured result.":"At these settings the agent does not save time: review costs as much as doing it by hand."}
for(var k=1;k<=5;k++)$("r"+k).oninput=roi;roi();

seg($("promptseg"));seg($("whyseg"));labReset();renderWhy();
var start=(location.hash||"#start").slice(1);show(TABS.some(function(x){return x[0]===start})?start:"start");
})();
