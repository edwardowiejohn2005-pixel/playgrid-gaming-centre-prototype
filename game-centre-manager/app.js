const stations = [
  {id:"S1",name:"Station 01",type:"PS5",status:"available",session:null},
  {id:"S2",name:"Station 02",type:"PS5",status:"available",session:null},
  {id:"S3",name:"Station 03",type:"PS4",status:"available",session:null},
  {id:"S4",name:"Station 04",type:"PS4",status:"available",session:null}
];
let payments=[], activity=[], sessionCounter=1, totalMinutesSold=0;
let prices={30:500,60:1000,120:1800};
const $=id=>document.getElementById(id);
const money=n=>"₦"+Number(n).toLocaleString("en-NG");
const nowTime=()=>new Date().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"});
const fmt=ms=>{let s=Math.max(0,Math.ceil(ms/1000));return `${String(Math.floor(s/3600)).padStart(2,"0")}:${String(Math.floor(s%3600/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`};
function toast(msg){let t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600)}
function log(msg,detail=""){activity.unshift({msg,detail,time:nowTime()});activity=activity.slice(0,8);renderActivity()}
function active(){return stations.filter(s=>s.session&&s.session.endAt>Date.now())}
function updateStats(){
 $("activeCount").textContent=active().length;
 $("availableCount").textContent=stations.length-active().length;
 let rev=payments.reduce((a,p)=>a+p.amount,0);
 $("revenue").textContent=money(rev);$("paymentRevenue").textContent=money(rev);
 $("paymentCount").textContent=payments.length;$("reportPayments").textContent=payments.length;
 $("reportSessions").textContent=sessionCounter-1;
 let mins=totalMinutesSold;$("timeSold").textContent=Math.floor(mins/60)+"h "+String(mins%60).padStart(2,"0")+"m";
}
function stationCard(s){
 let running=s.session&&s.session.endAt>Date.now(), rem=running?s.session.endAt-Date.now():0;
 return `<article class="station-card"><div class="station-top"><span class="station-name">${s.name}</span><span class="station-type">${s.type}</span></div><div class="station-visual">🎮</div><div class="station-meta"><span class="station-status ${running?"busy":""}">${running?"In session":"Available"}</span><span>${running?(s.session.customer||"Walk-in"):"Ready to play"}</span></div>${running?`<div class="timer" data-timer="${s.id}">${fmt(rem)}</div><div class="timer-caption">TIME REMAINING</div><div class="station-actions"><button class="tiny-btn accent" onclick="openExtend('${s.id}')">＋ Add time</button><button class="tiny-btn" onclick="endSession('${s.id}')">End session</button></div>`:`<div class="timer">Ready</div><div class="timer-caption">NO ACTIVE SESSION</div><div class="station-actions"><button class="tiny-btn accent" onclick="openStart('${s.id}')">Start session</button></div>`}</article>`;
}
function renderStations(){
 $("overviewStations").innerHTML=stations.map(stationCard).join("");
 $("allStations").innerHTML=stations.map(stationCard).join("");
 let opts=stations.filter(s=>!s.session||s.session.endAt<=Date.now()).map(s=>`<option value="${s.id}">${s.name} (${s.type})</option>`).join("");
 $("stationSelect").innerHTML=opts||'<option value="">No available stations</option>';
 updateStats();renderSessions();renderPayments();
}
function renderActivity(){
 $("activityList").innerHTML=activity.length?activity.map(a=>`<div class="activity-item"><div class="activity-dot">↗</div><div><b>${a.msg}</b><small>${a.detail}</small></div><span class="activity-time">${a.time}</span></div>`).join(""):'<div class="empty-row">No activity yet. Start a session to see activity here.</div>';
}
function renderSessions(){
 let rows=stations.filter(s=>s.session).map(s=>{let x=s.session;return `<tr><td><b>#${x.id}</b></td><td>${s.name} <small>${s.type}</small></td><td>${x.customer||"Walk-in"}</td><td>${x.started}</td><td><b data-table-timer="${s.id}">${fmt(x.endAt-Date.now())}</b></td><td><span class="pill success">Running</span></td><td><button class="tiny-btn" onclick="openExtend('${s.id}')">Extend</button> <button class="tiny-btn" onclick="endSession('${s.id}')">End</button></td></tr>`}).join("");
 $("sessionTable").innerHTML=rows||'<tr><td colspan="7" class="empty-row">No active sessions.</td></tr>';
}
function renderPayments(){
 $("paymentTable").innerHTML=payments.length?payments.slice().reverse().map(p=>`<tr><td>${p.ref}</td><td>${p.date}</td><td>${p.station}</td><td>${p.description}</td><td><b>${money(p.amount)}</b></td><td><span class="pill success">Demo paid</span></td></tr>`).join(""):'<tr><td colspan="6" class="empty-row">No demo payments recorded.</td></tr>';
}
function addPayment(s,minutes,amount,kind){
 let p={ref:"DEMO-"+String(Date.now()).slice(-7),date:new Date().toLocaleString(),station:s.name,description:`${minutes} minute ${kind}`,amount};
 payments.push(p);totalMinutesSold+=minutes;
}
function startSession(stationId,minutes,customer){
 let s=stations.find(x=>x.id===stationId);if(!s||s.session&&s.session.endAt>Date.now()){toast("That station is not available.");return}
 let amount=prices[minutes]??Math.round(prices[60]*minutes/60);
 s.session={id:String(sessionCounter++).padStart(4,"0"),customer,started:nowTime(),endAt:Date.now()+minutes*60000,paid:amount};
 s.status="busy";addPayment(s,minutes,amount,"session");log(`${s.name} session started`,`${minutes} minutes · ${money(amount)} demo payment`);
 renderStations();toast(`${s.name} session started`);
}
function endSession(id){
 let s=stations.find(x=>x.id===id);if(!s||!s.session)return;
 let wasExpired=s.session.endAt<=Date.now();log(`${s.name} session ${wasExpired?"expired":"ended"}`,`Session #${s.session.id} · ${s.session.customer||"Walk-in"}`);
 s.session=null;s.status="available";renderStations();toast(wasExpired?"Session time elapsed.":"Session ended.");
}
function openStart(id){
 renderStations();if(id){$("stationSelect").value=id}
 $("sessionModal").classList.add("show");
}
function openExtend(id){
 let s=stations.find(x=>x.id===id);if(!s||!s.session)return;
 $("extendSessionId").value=id;$("extendModal").classList.add("show");
}
$("sessionForm").addEventListener("submit",e=>{
 e.preventDefault();let id=$("stationSelect").value;if(!id){toast("No available station.");return}
 let minutes=Number($("durationSelect").value);startSession(id,minutes,$("customerName").value.trim());
 $("sessionModal").classList.remove("show");$("customerName").value="";
});
$("extendForm").addEventListener("submit",e=>{
 e.preventDefault();let s=stations.find(x=>x.id===$("extendSessionId").value);if(!s||!s.session)return;
 let m=Number($("extendDuration").value),amount=prices[m]??0;
 s.session.endAt=Math.max(Date.now(),s.session.endAt)+m*60000;s.session.paid+=amount;
 addPayment(s,m,amount,"extension");log(`${s.name} session extended`,`${m} extra minutes · ${money(amount)} demo payment`);
 $("extendModal").classList.remove("show");renderStations();toast("Session time extended.");
});
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>document.querySelectorAll(".modal-backdrop").forEach(m=>m.classList.remove("show"))));
document.querySelectorAll(".modal-backdrop").forEach(m=>m.addEventListener("click",e=>{if(e.target===m)m.classList.remove("show")}));
$("durationSelect").addEventListener("change",()=>{$("pricePreview").textContent=money(prices[Number($("durationSelect").value)])});
function showPage(page){
 document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active-page",p.id===page));
 document.querySelectorAll(".nav-item").forEach(n=>n.classList.toggle("active",n.dataset.page===page));
 $("pageTitle").textContent=({overview:"Overview",stations:"Stations",sessions:"Sessions",payments:"Payments",reports:"Reports",settings:"Settings"})[page]||"Overview";
 $("sidebar").classList.remove("open");
}
document.querySelectorAll(".nav-item").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.page)));
document.querySelectorAll("[data-goto]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.goto)));
["quickStart","stationStart","sessionStart"].forEach(id=>$(id).addEventListener("click",()=>openStart()));
$("menuBtn").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
$("helpBtn").addEventListener("click",()=>{showPage("settings");toast("Complete the setup checklist before launch.")});
$("saveCentre").addEventListener("click",()=>toast("Centre name saved for this demo."));
$("savePrices").addEventListener("click",()=>{prices={30:Number($("price30").value),60:Number($("price60").value),120:Number($("price120").value)};toast("Demo prices updated.");$("durationSelect").dispatchEvent(new Event("change"))});
$("integrationInfo").addEventListener("click",()=>toast("Pair and test each console with the chosen local controller."));
$("exportBtn").addEventListener("click",()=>{
 let lines=[["Reference","Date","Station","Description","Amount"],...payments.map(p=>[p.ref,p.date,p.station,p.description,p.amount])];
 let csv=lines.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(",")).join("\n");
 let a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="playgrid-demo-payments.csv";a.click();URL.revokeObjectURL(a.href);
});
setInterval(()=>{
 let expired=stations.filter(s=>s.session&&s.session.endAt<=Date.now());
 expired.forEach(s=>{log(`${s.name} timer elapsed`,`Session #${s.session.id} needs console power action`);s.session=null;s.status="available";});
 document.querySelectorAll("[data-timer]").forEach(el=>{let s=stations.find(x=>x.id===el.dataset.timer);if(s?.session)el.textContent=fmt(s.session.endAt-Date.now())});
 document.querySelectorAll("[data-table-timer]").forEach(el=>{let s=stations.find(x=>x.id===el.dataset.tableTimer);if(s?.session)el.textContent=fmt(s.session.endAt-Date.now())});
 if(expired.length)renderStations();else updateStats();
},1000);
renderStations();renderActivity();
