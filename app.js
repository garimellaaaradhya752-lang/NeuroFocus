const $ = id => document.getElementById(id);

$("a11y-toggle").onclick = () => {
  document.body.classList.toggle("a11y");
  const on = document.body.classList.contains("a11y");
  $("a11y-toggle").textContent = on ? "♿ Standard Text" : "♿ Accessibility";
  localStorage.setItem("nf_a11y", on ? "1" : "0");
};
if (localStorage.getItem("nf_a11y") === "1") {
  document.body.classList.add("a11y");
  $("a11y-toggle").textContent = "♿ Standard Text";
}

/* Motivational quotes */
const QUOTES = [
  "“The secret of getting ahead is getting started.” – Mark Twain",
  "“Whatever you can do, or dream you can, begin it. Boldness has genius, power and magic in it.” – Johann Wolfgang von Goethe",
  "“A goal without a plan is merely a wish.” – Antoine de Saint-Exupéry",
  "“Ever tried. Ever failed. No matter. Try Again. Fail again. Fail better.” – Samuel Beckett",
  "“The only failure is quitting. Everything else is just gathering information.” – Jen Sincero",
  "“Life isn't about finding yourself. Life is about creating yourself.” – George Bernard Shaw",
  "“Starve your distractions, feed your focus.” – Daniel Goleman",
  "“You will never reach your destination if you stop and throw stones at every dog that barks.” – Winston Churchill",
  "“Where focus goes, energy flows.” – Tony Robbins",
  "“What you stay focused on will grow.” – Roy T. Bennett",
  "“People think focus means saying yes to the thing you've got to focus on. It means saying no to the hundred other good ideas that there are.” – Steve Jobs"
];
/* Static quote: chosen once per launch/reload, never rotated */
(function showStaticQuote() {
  const el = document.getElementById("quote");
  if (!el) return;
  let last = -1;
  try {
    const stored = parseInt(localStorage.getItem("nf_last_quote"), 10);
    if (Number.isInteger(stored) && stored >= 0 && stored < QUOTES.length) last = stored;
  } catch (e) {}
  let idx;
  do { idx = Math.floor(Math.random() * QUOTES.length); }
  while (idx === last && QUOTES.length > 1);
  try { localStorage.setItem("nf_last_quote", String(idx)); } catch (e) {}
  el.textContent = QUOTES[idx];
})();

const T = [
  { id:"gamma40", t:"Intense Study · 40Hz Gamma Binaural", e:"🧠", type:"binaural", base:200, beat:40 },
  { id:"beta14",  t:"Memorize Faster · 14Hz Beta Binaural", e:"⚡", type:"binaural", base:180, beat:14 },
  { id:"locked",  t:"Locked In Mode · 40Hz Gamma Waves",    e:"🔒", type:"binaural", base:220, beat:40 },
  { id:"om432",   t:"OM Mantra · 432Hz A-U-M Cycle",        e:"🕉️", type:"om", base:432 },
  { id:"flute",   t:"Quiet Mind · Indian Flute",            e:"🎶", type:"flute" },
  { id:"pink",    t:"Pink Noise · Calm Focus Bed",          e:"🌸", type:"pink" },
  { id:"brown",   t:"Brown Noise · Deep Sensory Calm",      e:"🟤", type:"brown" }
];

let S = { name:"", pen:0, stars:0, real:{}, tasks:[], sessions:[], badges:{}, ch:{wk:"",done:{}}, eyeBreaks:0 };
try { Object.assign(S, JSON.parse(localStorage.getItem("nf")||"{}")); } catch(e){}
function save(){ try{ localStorage.setItem("nf", JSON.stringify(S)); }catch(e){} }
const dk = d => d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate();
const who = () => S.name || "Scholar";

function enter(n){
  S.name = n.trim(); save();
  $("onb").style.display = "none";
  $("hi").textContent = "Welcome, "+who()+"!";
  render();
}
$("go").onclick = () => enter($("nm").value);
$("skip").onclick = () => enter("");
$("nm").onkeydown = e => { if(e.key==="Enter") enter($("nm").value); };
$("chg").onclick = () => { $("onb").style.display="flex"; $("nm").value=S.name; };
if(S.name){ $("onb").style.display="none"; $("hi").textContent="Welcome, "+who()+"!"; }

let AC=null, activeNodes=[], sel=0, stopTimer=null;
function ensureCtx(){ if(!AC) AC=new (window.AudioContext||window.webkitAudioContext)(); if(AC.state==="suspended") AC.resume(); return AC; }
function addNode(n){ activeNodes.push(n); return n; }
function stopAudio(){
  if(stopTimer){ clearTimeout(stopTimer); stopTimer=null; }
  activeNodes.forEach(n=>{ try{ if(n.stop) n.stop(); else n.disconnect(); }catch(e){} });
  activeNodes=[]; $("cv").classList.remove("visible");
}

function playBinaural(base, beat){
  const ctx=ensureCtx();
  const master=addNode(ctx.createGain());
  master.gain.value=0; master.gain.linearRampToValueAtTime(0.16, ctx.currentTime+1.2);
  master.connect(ctx.destination);
  const merge=ctx.createChannelMerger(2);
  const oL=addNode(ctx.createOscillator()); oL.type="sine"; oL.frequency.value=base;
  const oR=addNode(ctx.createOscillator()); oR.type="sine"; oR.frequency.value=base+beat;
  const gL=ctx.createGain(); gL.gain.value=0.5;
  const gR=ctx.createGain(); gR.gain.value=0.5;
  oL.connect(gL); gL.connect(merge,0,0);
  oR.connect(gR); gR.connect(merge,0,1);
  merge.connect(master);
  const len=ctx.sampleRate*2; const buf=ctx.createBuffer(1,len,ctx.sampleRate); const d=buf.getChannelData(0);
  let last=0; for(let i=0;i<len;i++){ const w=Math.random()*2-1; last=(last+0.02*w)/1.02; d[i]=last*0.15; }
  const noise=addNode(ctx.createBufferSource()); noise.buffer=buf; noise.loop=true;
  const nf=ctx.createBiquadFilter(); nf.type="lowpass"; nf.frequency.value=300;
  const ng=ctx.createGain(); ng.gain.value=0.25;
  noise.connect(nf); nf.connect(ng); ng.connect(master);
  oL.start(); oR.start(); noise.start();
}

function playOM(freq){
  const ctx=ensureCtx();
  const master=addNode(ctx.createGain());
  master.gain.value=0; master.gain.linearRampToValueAtTime(0.11, ctx.currentTime+1.5);
  master.connect(ctx.destination);
  const o1=addNode(ctx.createOscillator()); o1.type="sine"; o1.frequency.value=freq;
  const o2=addNode(ctx.createOscillator()); o2.type="sine"; o2.frequency.value=freq*2;
  const o3=addNode(ctx.createOscillator()); o3.type="sine"; o3.frequency.value=freq*0.5;
  const g1=ctx.createGain(); g1.gain.value=0.7;
  const g2=ctx.createGain(); g2.gain.value=0.16;
  const g3=ctx.createGain(); g3.gain.value=0.2;
  o1.connect(g1); o2.connect(g2); o3.connect(g3);
  const f1=ctx.createBiquadFilter(); f1.type="peaking"; f1.Q.value=3.2; f1.gain.value=9;
  const f2=ctx.createBiquadFilter(); f2.type="peaking"; f2.Q.value=2.0; f2.gain.value=5;
  const warm=ctx.createBiquadFilter(); warm.type="lowpass"; warm.frequency.value=1500; warm.Q.value=0.5;
  g1.connect(f1); g2.connect(f1); g3.connect(f1);
  f1.connect(f2); f2.connect(warm); warm.connect(master);
  o1.start(); o2.start(); o3.start();
  function cycle(t0){
    const A=t0, U=t0+2.3, M=t0+4.6, end=t0+7.0;
    f1.frequency.setValueAtTime(720,A); f2.frequency.setValueAtTime(1050,A);
    master.gain.setValueAtTime(0.10,A); master.gain.linearRampToValueAtTime(0.12,A+0.7);
    f1.frequency.linearRampToValueAtTime(520,U); f2.frequency.linearRampToValueAtTime(880,U);
    f1.frequency.linearRampToValueAtTime(260,M); f2.frequency.linearRampToValueAtTime(1350,M);
    master.gain.linearRampToValueAtTime(0.08,M+0.5); master.gain.linearRampToValueAtTime(0.10,end);
  }
  const now=ctx.currentTime+0.2;
  for(let i=0;i<16;i++) cycle(now+i*7.1);
}

function playFlute(){
  const ctx=ensureCtx();
  const master=addNode(ctx.createGain());
  master.gain.value=0; master.gain.linearRampToValueAtTime(0.18, ctx.currentTime+1);
  master.connect(ctx.destination);
  function note(freq, when, dur){
    const o=addNode(ctx.createOscillator()); o.type="sine"; o.frequency.setValueAtTime(freq,when);
    const vib=addNode(ctx.createOscillator()); vib.frequency.value=5.1;
    const vg=ctx.createGain(); vg.gain.setValueAtTime(0,when); vg.gain.linearRampToValueAtTime(3.5,when+0.35);
    vib.connect(vg); vg.connect(o.frequency); vib.start(when); vib.stop(when+dur);
    const nLen=Math.floor(ctx.sampleRate*dur); const nBuf=ctx.createBuffer(1,nLen,ctx.sampleRate);
    const nd=nBuf.getChannelData(0); for(let i=0;i<nLen;i++) nd[i]=Math.random()*2-1;
    const noise=addNode(ctx.createBufferSource()); noise.buffer=nBuf;
    const nf=ctx.createBiquadFilter(); nf.type="bandpass"; nf.frequency.value=freq*2.1; nf.Q.value=0.8;
    const ng=ctx.createGain(); ng.gain.setValueAtTime(0.0001,when); ng.gain.linearRampToValueAtTime(0.04,when+0.08); ng.gain.linearRampToValueAtTime(0.0001,when+dur);
    noise.connect(nf); nf.connect(ng); ng.connect(master); noise.start(when);
    const form=ctx.createBiquadFilter(); form.type="bandpass"; form.frequency.value=880; form.Q.value=1.6;
    const g=ctx.createGain(); g.gain.setValueAtTime(0.0001,when); g.gain.linearRampToValueAtTime(0.4,when+0.1); g.gain.linearRampToValueAtTime(0.0001,when+dur);
    o.connect(form); form.connect(g); g.connect(master); o.start(when); o.stop(when+dur+0.05);
  }
  const mel=[392,440,493.88,523.25,587.33,523.25,493.88,440,392,349.23,392,440,523.25,587.33,523.25,440,392];
  let t=ctx.currentTime+0.3;
  mel.forEach((f,i)=>{ const dur=1.8+(i%3)*0.3; note(f,t,dur); t+=dur*0.82; });
  stopTimer=setTimeout(()=>{ if(activeNodes.length) playFlute(); }, (t-ctx.currentTime+0.8)*1000);
}

function playNoise(type){
  const ctx=ensureCtx();
  const master=addNode(ctx.createGain());
  master.gain.value=0; master.gain.linearRampToValueAtTime(type==="brown"?0.22:0.18, ctx.currentTime+0.8);
  master.connect(ctx.destination);
  const len=ctx.sampleRate*4; const buf=ctx.createBuffer(1,len,ctx.sampleRate); const data=buf.getChannelData(0);
  if(type==="pink"){
    let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0;
    for(let i=0;i<len;i++){
      const w=Math.random()*2-1;
      b0=0.99886*b0+w*0.0555179; b1=0.99332*b1+w*0.0750759; b2=0.96900*b2+w*0.1538520;
      b3=0.86650*b3+w*0.3104856; b4=0.55000*b4+w*0.5329522; b5=-0.7616*b5-w*0.0168980;
      data[i]=(b0+b1+b2+b3+b4+b5+b6+w*0.5362)*0.11; b6=w*0.115926;
    }
  } else {
    let last=0;
    for(let i=0;i<len;i++){ const w=Math.random()*2-1; last=(last+0.02*w)/1.02; data[i]=last*3.5; }
  }
  const src=addNode(ctx.createBufferSource()); src.buffer=buf; src.loop=true; src.connect(master); src.start();
}

function playTrack(index){
  stopAudio(); const track=T[index]; sel=index; mark();
  $("art").textContent=track.e; $("ctitle").textContent=track.t; $("csub").textContent="Playing offline";
  $("cv").classList.add("visible");
  try{
    if(track.type==="binaural") playBinaural(track.base, track.beat);
    else if(track.type==="om") playOM(track.base);
    else if(track.type==="flute") playFlute();
    else if(track.type==="pink") playNoise("pink");
    else if(track.type==="brown") playNoise("brown");
  }catch(e){ $("csub").textContent="Click Play after interacting with the page"; }
}

const pl=$("pl");
T.forEach((t,i)=>{
  const li=document.createElement("li"); li.tabIndex=0;
  li.innerHTML=`<span class="emoji">${t.e}</span><span>${t.t}</span>`;
  li.onclick=()=>{ sel=i; mark(); playTrack(i); };
  li.onkeydown=e=>{ if(e.key==="Enter") li.click(); };
  pl.appendChild(li);
});
function mark(){ [...pl.children].forEach((l,i)=>l.className=i===sel?"on":""); }
mark();
$("play").onclick=()=>playTrack(sel);
$("stop").onclick=stopAudio;

function chime(){
  try{
    const ctx=ensureCtx();
    [349.23,440.00,523.25].forEach((f,i)=>{
      const o=ctx.createOscillator(); o.type="sine"; o.frequency.value=f;
      const g=ctx.createGain(); const t0=ctx.currentTime+i*0.04;
      g.gain.setValueAtTime(0.0001,t0); g.gain.linearRampToValueAtTime(0.12,t0+0.06);
      g.gain.exponentialRampToValueAtTime(0.0001,t0+1.4);
      o.connect(g); g.connect(ctx.destination); o.start(t0); o.stop(t0+1.5);
    });
  }catch(e){}
}
let toastT=null;
function toast(m){ const t=$("toast"); t.textContent=m; t.style.display="block"; clearTimeout(toastT); toastT=setTimeout(()=>t.style.display="none",3000); }
const CQ=[]; let cBusy=false;
function celebrate(m){ CQ.push(m); if(!cBusy) nextCelebration(); }
function nextCelebration(){ const m=CQ.shift(); if(!m){ cBusy=false; return; } cBusy=true; toast(m); setTimeout(nextCelebration,3400); }

let sessPen=0, scoreSum=0, scoreN=0; // per-session penalties + running focus-score average
function resetSess(){ sessPen=0; scoreSum=0; scoreN=0; }
let totalSec=25*60, left=totalSec, run=false, score=100, acc=0, calm=0, lastDrift=0;
function fmt(){ return String(Math.floor(left/60)).padStart(2,"0")+":"+String(left%60).padStart(2,"0"); }
function drawPie(){
  const c=$("pie"), ctx=c.getContext("2d"), W=c.width, H=c.height, r=W/2-4, cx=W/2, cy=H/2;
  ctx.clearRect(0,0,W,H);
  ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2); ctx.fillStyle="#0c1233"; ctx.fill();
  const pct=left/totalSec;
  if(pct>0.001){
    ctx.beginPath(); ctx.moveTo(cx,cy);
    ctx.arc(cx,cy,r,-Math.PI/2,-Math.PI/2+pct*Math.PI*2,false); ctx.closePath();
    const g=ctx.createRadialGradient(cx,cy,0,cx,cy,r); g.addColorStop(0,"#5eead4"); g.addColorStop(1,"#0d9488");
    ctx.fillStyle=g; ctx.fill();
  }
  ctx.beginPath(); ctx.arc(cx,cy,r*0.55,0,Math.PI*2); ctx.fillStyle="#1b2347"; ctx.fill();
}
function streak(){ let n=0,d=new Date(); if(!S.real[dk(d)]) d.setDate(d.getDate()-1); while(S.real[dk(d)]){ n++; d.setDate(d.getDate()-1);} return n; }
function paint(){
  $("tm").textContent=fmt(); $("sc").textContent=Math.round(score);
  const z=score>=80?1:score>=50?2:3;
  $("zone").className="zone z"+z;
  $("zone").textContent="Zone "+z+" · "+["Hyper-Focus","Steady Focus","Distracted"][z-1];
  const m=$("mt"); m.style.width=score+"%"; m.style.background=z===1?"var(--teal)":z===2?"var(--amb)":"var(--red)";
  $("eyec").textContent=S.eyeBreaks; $("pen").textContent=S.pen; $("stars").textContent=S.stars; $("strk").textContent=streak();
  $("sv").textContent=S.pen?"You have saved about "+(S.pen*23)+" minutes of lost focus.":"Stay on task: every alert you heed saves about 23 minutes.";
  drawPie();
}
function setDuration(min){
  totalSec=min*60; left=totalSec; run=false; resetSess();
  document.querySelectorAll(".preset-btn").forEach(b=>b.classList.toggle("active",+b.dataset.min===min));
  paint();
}
document.querySelectorAll(".preset-btn").forEach(b=>b.onclick=()=>setDuration(+b.dataset.min));
function drift(why){
  const now=Date.now(); if(now-lastDrift<4000) return; lastDrift=now;
  chime(); score=30; S.pen++; if(run) sessPen++; calm=0; save();
  const b=$("banner"); b.textContent="Intervention: "+why+". Reset posture and refocus, "+who()+".";
  b.classList.add("show"); setTimeout(()=>b.classList.remove("show"),3500);
  paint(); render();
}
setInterval(()=>{
  if(score<100) score=Math.min(100,score+(run?1.2:0.4));
  if(run){
    left--; acc++; calm++; scoreSum+=score; scoreN++;
    if(acc%60===0){ const k=dk(new Date()); S.real[k]=(S.real[k]||0)+1; save(); render(); }
    if(calm%300===0){ S.stars++; save(); toast("+1 ⭐ Focus Star for 5 calm minutes!"); }
    if(left<=0){ const doneMin=totalSec/60; run=false; S.stars++; left=totalSec; chime(); celebrate("Session complete, "+who()+"! +1 ⭐"); recordSession(doneMin); }
  }
  eyeTick();
  paint();
},1000);
$("st").onclick=()=>{ if(!run && left===totalSec) resetSess(); run=true; ensureCtx(); };
$("ps").onclick=()=>{ run=false; };
$("rs").onclick=()=>{ run=false; left=totalSec; score=100; resetSess(); paint(); };

/* ========== CAMERA – MediaPipe Face Mesh (on-device) ========== */
let stream = null;
let faceMesh = null;
let base = null;          // { x, y, scale } normalized 0–1
let latestPose = null;    // last successful landmark reading
let missFrames = 0;       // consecutive frames with no / bad face
let badPoseFrames = 0;    // consecutive frames past threshold
const CHECK_MS = 350;     // ~3 checks per second
let checkTimer = null;

// Landmark indices (MediaPipe Face Mesh)
const LM = { NOSE: 1, L_EYE: 33, R_EYE: 263, L_EYE_I: 133, R_EYE_I: 362 };

function extractPose(landmarks) {
  if (!landmarks || landmarks.length < 300) return null;
  const nose = landmarks[LM.NOSE];
  const le = landmarks[LM.L_EYE];
  const re = landmarks[LM.R_EYE];
  const lei = landmarks[LM.L_EYE_I];
  const rei = landmarks[LM.R_EYE_I];
  // Mid-eye Y is more stable for slouch than nose alone
  const eyeMidY = (le.y + re.y + lei.y + rei.y) / 4;
  // Inter-ocular distance ≈ face scale / facing camera
  const scale = Math.hypot(re.x - le.x, re.y - le.y);
  return {
    x: nose.x,          // 0–1, left→right in image (video is CSS-mirrored)
    y: eyeMidY,         // 0–1, top→bottom
    scale: scale
  };
}

function initFaceMesh() {
  if (faceMesh) return Promise.resolve();
  return new Promise((resolve, reject) => {
    try {
      faceMesh = new FaceMesh({
        locateFile: (file) =>
          `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`
      });
      faceMesh.setOptions({
        maxNumFaces: 1,
        refineLandmarks: true,
        minDetectionConfidence: 0.6,
        minTrackingConfidence: 0.55
      });
      faceMesh.onResults((results) => {
        const lm = results.multiFaceLandmarks && results.multiFaceLandmarks[0];
        if (lm) { latestPose = extractPose(lm); trackBlink(lm); }   // runs on every processed frame
        else    { latestPose = null; closedAt = 0; }
      });
      resolve();
    } catch (err) {
      reject(err);
    }
  });
}

// Fast loop (~15 FPS ceiling) feeds frames to Face Mesh. Blinks last only 100–300 ms,
// so the old ~3 FPS rate would miss most of them. The busy flag drops frames on slow devices.
const FRAME_MS = 66;
let frameTimer = null, frameBusy = false;
async function sendFrame() {
  if (frameBusy || !stream || !faceMesh || $("vid").readyState < 2) return;
  frameBusy = true;
  try { await faceMesh.send({ image: $("vid") }); } catch (e) { /* ignore transient send errors */ }
  frameBusy = false;
}

// Slow loop (every CHECK_MS): posture/gaze decision on the newest landmarks (logic unchanged).
function checkPosture() {
  if (!stream) return;
  if (latestPose) missFrames = 0; else missFrames++;
  if (!base) return;

  let why = "";

  // 1) Face lost / turned fully away for ~2 s (≈ 6 checks at 350 ms)
  if (!latestPose || missFrames >= 6) {
    why = "you looked away from the desk";
  } else {
    // Thresholds scale with face size so distance-to-camera is less critical
    const xTol = Math.max(0.12, base.scale * 1.8);
    const yTol = Math.max(0.06, base.scale * 0.9);
    const scaleMin = base.scale * 0.55; // turned away → iod shrinks

    // Looking left / right (nose X drift) or strong turn (scale drop)
    if (Math.abs(latestPose.x - base.x) > xTol || latestPose.scale < scaleMin) {
      why = "you looked away from the desk";
    }
    // Slouch: eyes/nose dropped in the frame (Y increased)
    else if (latestPose.y - base.y > yTol) {
      why = "you are slouching";
    }
  }

  if (why) {
    badPoseFrames++;
    // Require ~2 seconds of sustained bad posture before intervening
    if (badPoseFrames >= 6) {
      badPoseFrames = 0;
      drift(why);
    }
  } else {
    badPoseFrames = 0;
  }
}

$("cam").onclick = async () => {
  if (stream) return;
  try {
    $("cs").textContent = "Loading face tracker…";
    await initFaceMesh();

    stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 640, height: 480, facingMode: "user" },
      audio: false
    });
    $("vid").srcObject = stream;
    await $("vid").play();
    $("vid").style.display = "block";
    $("cs").textContent = "Camera on. Sit upright, face the screen, then click Calibrate.";

    // Fast frame loop (blinks) + slow posture check (~3 per second)
    blinkStart = 0; lastFaceTs = 0; blinkTs = []; closedAt = 0;
    if (checkTimer) clearInterval(checkTimer);
    if (frameTimer) clearInterval(frameTimer);
    checkTimer = setInterval(checkPosture, CHECK_MS);
    frameTimer = setInterval(sendFrame, FRAME_MS);
    updateTelemetryUI();
  } catch (e) {
    stream = null;
    $("cs").textContent = "Camera / tracker unavailable. Allow camera access or use Simulate Drift.";
    console.warn(e);
  }
};

$("cal").onclick = () => {
  if (!stream) {
    $("cs").textContent = "Enable the camera first.";
    return;
  }
  if (!latestPose) {
    $("cs").textContent = "No face detected. Face the camera with good lighting and try again.";
    return;
  }
  // Store baseline (average of current stable pose)
  base = { x: latestPose.x, y: latestPose.y, scale: latestPose.scale };
  missFrames = 0;
  badPoseFrames = 0;
  $("cs").textContent = "Calibrated. Looking away or slouching for ~2 s triggers a chime.";
};

$("off").onclick = () => {
  if (checkTimer) { clearInterval(checkTimer); checkTimer = null; }
  if (frameTimer) { clearInterval(frameTimer); frameTimer = null; }
  if (stream) stream.getTracks().forEach(t => t.stop());
  stream = null;
  base = null;
  latestPose = null;
  missFrames = 0;
  badPoseFrames = 0;
  $("vid").srcObject = null;
  $("vid").style.display = "none";
  $("cs").textContent = "Camera is off.";
  resetTelemetry();
};

$("sim").onclick = () => { lastDrift = 0; drift("simulated drift"); };

/* ========== LIVE SENSOR TELEMETRY – real, on-device measurements ========== */
/* --- Blink rate via Eye Aspect Ratio (EAR) on Face Mesh landmarks --- */
const EAR_T = 0.21;          // below this = eye closed
const BLINK_MAX_MS = 700;    // longer closures (looking down, resting eyes) are not blinks
const BLINK_MIN_GAP = 150;   // ms; refractory period so one blink is counted once
const BLINK_WIN = 60000;     // rolling window for blinks/min
const BLINK_WARMUP = 20000;  // need 20 s of tracking before showing a rate / warning
const FACE_GAP_MS = 3000;    // face missing this long => restart the measurement
let blinkTs = [], blinkStart = 0, lastFaceTs = 0, closedAt = 0, lastBlinkTs = 0;

function earOf(lm, top, bot, l, r, W, H) {
  // landmarks are normalised 0–1, so scale to pixels first (width and height differ)
  const v = Math.hypot((lm[top].x - lm[bot].x) * W, (lm[top].y - lm[bot].y) * H);
  const h = Math.hypot((lm[l].x - lm[r].x) * W, (lm[l].y - lm[r].y) * H);
  return h ? v / h : 0;
}
function trackBlink(lm) {
  if (!lm || lm.length < 387) return;
  const v = $("vid"), W = v.videoWidth || 640, H = v.videoHeight || 480, now = Date.now();
  const ear = (earOf(lm, 159, 145, 33, 133, W, H) + earOf(lm, 386, 374, 362, 263, W, H)) / 2;
  if (now - lastFaceTs > FACE_GAP_MS) { blinkStart = now; blinkTs = []; closedAt = 0; }
  lastFaceTs = now;
  if (ear < EAR_T) { if (!closedAt) closedAt = now; }
  else if (closedAt) {                         // eye re-opened: count exactly once
    const dur = now - closedAt; closedAt = 0;
    if (dur <= BLINK_MAX_MS && now - lastBlinkTs >= BLINK_MIN_GAP) {
      lastBlinkTs = now; blinkTs.push(now); updateTelemetryUI();
    }
  }
}

/* --- Ambient light from real webcam pixels --- */
let luxEMA = null;
function sampleLux() {
  const v = $("vid");
  if (!stream || v.readyState < 2) return;
  const c = $("cnv"), ctx = c.getContext("2d", { willReadFrequently: true }), W = c.width, H = c.height;
  ctx.drawImage(v, 0, 0, W, H);
  const x0 = Math.floor(W * 0.25), y0 = Math.floor(H * 0.25), w = Math.floor(W * 0.5), h = Math.floor(H * 0.5);
  const d = ctx.getImageData(x0, y0, w, h).data;         // centre half of the frame
  let sum = 0;
  for (let i = 0; i < d.length; i += 4) sum += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
  const Y = sum / (d.length / 4);                         // 0–255 perceived brightness
  const est = 50 + (Y / 255) * 750;                       // map to ~50–800 lux
  luxEMA = luxEMA == null ? est : luxEMA * 0.5 + est * 0.5;
  $("lux").textContent = Math.round(luxEMA);
}

/* --- UI --- */
function updateTelemetryUI() {
  const el = $("blink"), ts = $("ts"); let msg, warn = false, val = "--";
  if (!stream) msg = "Enable the camera to measure blink rate and ambient light.";
  else {
    const now = Date.now();
    if (now - lastFaceTs > FACE_GAP_MS) msg = "No face detected. Face the camera to track blinks.";
    else {
      const span = Math.min(BLINK_WIN, now - blinkStart);
      if (span < BLINK_WARMUP) msg = "Measuring blink rate… (about 20 s)";
      else {
        const n = blinkTs.filter(t => now - t <= BLINK_WIN).length;
        const rate = Math.round(n * 60000 / span);
        val = rate;
        if (rate < 8) { warn = true; msg = "⚠️ Low blink rate (<8/min): Digital eye strain detected. Blink consciously."; }
        else msg = "Blink rate is healthy (15–20/min optimal).";
      }
    }
  }
  if (el.textContent !== String(val)) el.textContent = val;
  if (ts.textContent !== msg) ts.textContent = msg;
  ts.style.color = warn ? "var(--amb)" : "";
}
function resetTelemetry() {
  blinkTs = []; blinkStart = 0; lastFaceTs = 0; closedAt = 0; luxEMA = null;
  $("lux").textContent = "--";
  updateTelemetryUI();
}
setInterval(() => {
  const now = Date.now(); blinkTs = blinkTs.filter(t => now - t <= BLINK_WIN);
  if (stream) sampleLux(); else $("lux").textContent = "--";
  updateTelemetryUI();
}, 1500);

/* ========== STUDY PLANNER · WEEKLY CHALLENGES · BADGES ========== */
/* --- Planner --- */
function taskCount(){
  const d=S.tasks.filter(t=>t.done).length;
  $("tcount").textContent=S.tasks.length ? d+" / "+S.tasks.length+" done" : "No tasks yet. Add your first subject above.";
}
function renderTasks(){
  const ul=$("tl"); ul.textContent="";
  S.tasks.forEach(t=>{
    const li=document.createElement("li"); if(t.done) li.className="done";
    const lb=document.createElement("label"); lb.className="tk";
    const cb=document.createElement("input"); cb.type="checkbox"; cb.checked=!!t.done;
    cb.onchange=()=>{ t.done=cb.checked; li.classList.toggle("done",t.done); save(); taskCount(); };
    const sp=document.createElement("span"); sp.textContent=t.text;
    lb.append(cb,sp);
    const del=document.createElement("button"); del.type="button"; del.className="sec del"; del.textContent="✕";
    del.title="Delete task"; del.setAttribute("aria-label","Delete task: "+t.text);
    del.onclick=()=>{
      const i=S.tasks.indexOf(t); S.tasks.splice(i,1); save(); renderTasks();
      const btns=ul.querySelectorAll(".del");
      (btns[i]||btns[btns.length-1]||$("ti")).focus();
    };
    li.append(lb,del); ul.appendChild(li);
  });
  taskCount();
}
$("tf").onsubmit=e=>{
  e.preventDefault();
  const v=$("ti").value.trim(); if(!v) return;
  if(S.tasks.length>=100){ toast("Task list is full (100)"); return; }
  S.tasks.push({ id:Date.now().toString(36)+Math.random().toString(36).slice(2,6), text:v.slice(0,80), done:false });
  save(); renderTasks(); $("ti").value=""; $("ti").focus();
};

/* --- Session log (feeds challenges + badges) --- */
const CLEAN_MIN=10; // a "clean" posture session must be at least this many minutes
function recordSession(min){
  S.sessions.push({ ts:Date.now(), min:min, pen:sessPen, score:scoreN?Math.round(scoreSum/scoreN):Math.round(score) });
  if(S.sessions.length>300) S.sessions=S.sessions.slice(-300);
  resetSess(); save(); gameUpdate();
}
const weekStart=()=>{ const d=new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate()-((d.getDay()+6)%7)); return d; }; // Monday 00:00
const totalMin=()=>Object.values(S.real).reduce((a,b)=>a+b,0);
const weekSessions=()=>{ const t=weekStart().getTime(); return S.sessions.filter(s=>s.ts>=t); };

/* --- Weekly challenges --- */
const CHALL=[
  { id:"deep",     name:"Deep Diver",       desc:"Complete four 25-minute focus sessions this week.", goal:4,
    val:()=>weekSessions().filter(s=>s.min>=25).length },
  { id:"posture",  name:"Iron Posture",     desc:"Finish a session ("+CLEAN_MIN+"+ min) with zero slouching penalties.", goal:1,
    val:()=>weekSessions().some(s=>s.min>=CLEAN_MIN && s.pen===0)?1:0 },
  { id:"momentum", name:"Mindful Momentum", desc:"Maintain a 3-day focus streak.", goal:3,
    val:()=>streak() }
];
function renderChallenges(){
  $("wc").innerHTML=CHALL.map(c=>{
    const done=!!S.ch.done[c.id], v=done?c.goal:Math.min(c.val(),c.goal);
    return '<div class="ch-item'+(done?' done':'')+'"><div class="ch-top"><b>'+c.name+'</b><span>'+(done?'✓ ':'')+v+' / '+c.goal+' Completed</span></div>'+
      '<p>'+c.desc+'</p>'+
      '<div class="meter" role="progressbar" aria-label="'+c.name+' progress" aria-valuemin="0" aria-valuemax="'+c.goal+'" aria-valuenow="'+v+'"><i style="width:'+(v/c.goal*100)+'%"></i></div></div>';
  }).join("")+'<div class="lbl">Challenges reset every Monday.</div>';
}

/* --- Badges --- */
const BADGES=[
  { id:"first",    ico:"🥉", name:"First Step",      desc:"Complete your very first study sprint.", goal:1,   unit:"",      val:()=>S.sessions.length },
  { id:"flow",     ico:"🥈", name:"Flow State",      desc:"Accumulate 100 focus minutes.",          goal:100, unit:" min",  val:totalMin },
  { id:"posture",  ico:"🥇", name:"Posture Master",  desc:"Avert 10 distraction/slouch penalties.", goal:10,  unit:"",      val:()=>S.pen },
  { id:"guardian", ico:"🌟", name:"Streak Guardian", desc:"Achieve a 3-day consecutive study streak.", goal:3, unit:" days", val:()=>streak() }
];
function renderBadges(){
  let n=0;
  $("bgs").innerHTML=BADGES.map(b=>{
    const ts=S.badges[b.id], v=Math.min(b.val(),b.goal); if(ts) n++;
    const status=ts
      ? 'Unlocked · '+new Date(ts).toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"})+' '+new Date(ts).toLocaleTimeString(undefined,{hour:"2-digit",minute:"2-digit"})
      : '🔒 Locked · '+v+' / '+b.goal+b.unit;
    return '<div class="bdg '+(ts?'unlocked':'locked')+'" role="listitem"><div class="ico" aria-hidden="true">'+b.ico+'</div>'+
      '<div class="bn">'+b.name+'</div><div class="bd">'+b.desc+'</div><div class="bs">'+status+'</div></div>';
  }).join("");
  $("bcount").textContent=n+" / "+BADGES.length+" unlocked";
}

/* --- Unlock engine: called from render() and when a session finishes --- */
let gameReady=false; // false during first load => retroactive unlocks stay silent
function gameUpdate(){
  const announce=gameReady, wk=dk(weekStart()); let dirty=false;
  if(!S.ch || !S.ch.done || S.ch.wk!==wk){ S.ch={ wk:wk, done:{} }; dirty=true; }
  CHALL.forEach(c=>{
    if(!S.ch.done[c.id] && c.val()>=c.goal){
      S.ch.done[c.id]=Date.now(); dirty=true;
      if(announce){ chime(); celebrate("🏆 Challenge complete: "+c.name+"!"); }
    }
  });
  BADGES.forEach(b=>{
    if(!S.badges[b.id] && b.val()>=b.goal){
      S.badges[b.id]=Date.now(); dirty=true;
      if(announce){ chime(); celebrate(b.ico+" Badge unlocked: "+b.name+"!"); }
    }
  });
  if(dirty) save();
  renderChallenges(); renderBadges();
}
renderTasks();

/* ========== CSV EXPORT · 20-20-20 REMINDER · 30-DAY HEATMAP ========== */
/* --- 1. CSV study-log export (client-side only) --- */
const isoDay=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const csvCell=v=>{ v=(v==null)?"":String(v); return /[",\r\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v; };
function exportCSV(){
  const rows=[];
  if(S.sessions.length){
    S.sessions.forEach(x=>rows.push([new Date(x.ts).toISOString(), isoDay(new Date(x.ts)), x.min, x.pen, x.score]));
  } else {
    // no completed sessions logged: fall back to daily totals from S.real
    Object.keys(S.real).filter(k=>S.real[k]>0)
      .map(k=>{ const p=k.split("-"); return { d:p[0]+"-"+p[1].padStart(2,"0")+"-"+p[2].padStart(2,"0"), m:S.real[k] }; })
      .sort((a,b)=>a.d<b.d?-1:1)
      .forEach(r=>rows.push(["", r.d, r.m, "", ""]));
  }
  if(!rows.length){ toast("No completed study sessions to export yet."); return; }
  const csv=["Timestamp,Date,Minutes Focused,Slouch Penalties Averted,Focus Score"]
    .concat(rows.map(r=>r.map(csvCell).join(","))).join("\r\n")+"\r\n";
  const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
  const a=document.createElement("a"); a.href=url; a.download="neurofocus-study-log.csv";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
$("exp-csv").onclick=exportCSV;

/* --- 2. 20-20-20 optical recovery --- */
const EYE_EVERY=1200, EYE_REST=20, EYE_LINGER=6; // seconds
let eyeSec=0, eyeLeft=0, eyeOpen=false, eyeDone=false;
function paintEye(){
  $("eye-n").textContent=eyeDone?"✓ +1 ⭐":eyeLeft+"s";
  $("eye").classList.toggle("done",eyeDone);
}
function eyeShow(){
  eyeOpen=true; eyeDone=false; eyeLeft=EYE_REST;
  $("eye-msg").innerHTML="👁️ <b>20-20-20 Optical Relief:</b> Look at an object 20 feet (6 meters) away for 20 seconds to relax your eye muscles.";
  paintEye(); $("eye").classList.add("show"); chime();
}
function eyeClose(){
  if(!eyeOpen) return;
  if(!eyeDone) toast("Eye break skipped. Finish the full 20 seconds to earn the star.");
  eyeOpen=false; eyeLeft=0; $("eye").classList.remove("show"); $("eye-msg").textContent="";
}
function eyeTick(){ // called once per second from the main timer
  if(run){ if(++eyeSec>=EYE_EVERY){ eyeSec=0; if(!eyeOpen) eyeShow(); } } else eyeSec=0;
  if(!eyeOpen) return;
  if(!eyeDone){
    if(--eyeLeft<=0){
      eyeDone=true; eyeLeft=EYE_LINGER; S.eyeBreaks++; S.stars++; save();
      celebrate("👁️ Optical break complete! +1 ⭐");
    }
    paintEye();
  } else if(--eyeLeft<=0) eyeClose();
}
$("eye-ok").onclick=eyeClose;

/* --- 3. 30-day cognitive heatmap --- */
function renderHeat(){
  const now=new Date(); let html="";
  for(let i=29;i>=0;i--){
    const d=new Date(now); d.setDate(now.getDate()-i);
    const m=S.real[dk(d)]||0, lvl=m>50?3:m>25?2:m>0?1:0;
    const tip=d.toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"})+": "+m+" min focused";
    html+='<div class="hm hm'+lvl+(i===0?' today':'')+'" role="img" title="'+tip+'" aria-label="'+tip+(i===0?' (today)':'')+'"></div>';
  }
  $("heat").innerHTML=html;
}
renderHeat();

let mode="week";
function demo(d){ return 35+((d.getDate()*37+d.getMonth()*19)%60); }
function series(){
  const n=mode==="week"?7:30, out=[], now=new Date();
  for(let i=n-1;i>=0;i--){
    const d=new Date(now); d.setDate(now.getDate()-i);
    const r=S.real[dk(d)]||0;
    out.push({ m:i===0?r:demo(d)+r, l:mode==="week"?d.toLocaleDateString("en",{weekday:"short"}):(i%5===0?d.getDate():""), t:i===0 });
  }
  return out;
}
function render(){
  $("bw").className=mode==="week"?"":"sec"; $("bm").className=mode==="month"?"":"sec";
  const s=series(), mx=Math.max(...s.map(x=>x.m),1);
  $("ch").innerHTML=s.map(x=>'<div class="'+(x.t?"today":"")+'" style="height:'+Math.max(2,x.m/mx*100)+'%" title="'+x.m+' min"><span>'+x.l+'</span></div>').join("");
  const tot=s.reduce((a,x)=>a+x.m,0), avg=Math.round(tot/s.length), best=Math.max(...s.map(x=>x.m));
  $("sm").textContent=who()+"'s "+(mode==="week"?"weekly":"monthly")+" report: "+(tot/60).toFixed(1)+" hours focused (avg "+avg+" min/day, best "+best+" min). Penalties averted: "+S.pen+" (~"+(S.pen*23)+" min saved). Stars: "+S.stars+". Streak: "+streak()+" days. Optical relief breaks: "+S.eyeBreaks+".";
  renderHeat();
  gameUpdate();
}
$("bw").onclick=()=>{ mode="week"; render(); };
$("bm").onclick=()=>{ mode="month"; render(); };
/* ========== SIDEBAR NAVIGATION & VIEW SWITCHING ========== */
/* Views are only shown/hidden with the .hidden class. Nothing is removed or re-created,
   so the timer, camera stream, Face Mesh loop and Web Audio keep running untouched. */
const NAV_VIEWS=["focus","plan","analytics","badges"];
const isMobileNav=()=>window.matchMedia("(max-width:800px)").matches;
const navExpanded=()=>isMobileNav()?document.body.classList.contains("nav-open"):!document.body.classList.contains("nav-collapsed");
function syncNavAria(){ $("nav-toggle").setAttribute("aria-expanded",String(navExpanded())); }
function setNav(open){
  if(isMobileNav()) document.body.classList.toggle("nav-open",open);
  else document.body.classList.toggle("nav-collapsed",!open);
  syncNavAria();
}
function showView(id){
  NAV_VIEWS.forEach(v=>{
    $("view-"+v).classList.toggle("hidden",v!==id);
    const b=document.querySelector('.nav-btn[data-view="'+v+'"]');
    b.classList.toggle("active",v===id);
    if(v===id) b.setAttribute("aria-current","page"); else b.removeAttribute("aria-current");
  });
  if(isMobileNav()){ setNav(false); $("nav-toggle").focus(); }
}
document.querySelectorAll(".nav-btn").forEach(b=>b.onclick=()=>showView(b.dataset.view));
$("nav-toggle").onclick=()=>setNav(!navExpanded());
$("scrim").onclick=()=>setNav(false);
document.addEventListener("keydown",e=>{
  if(e.key==="Escape" && isMobileNav() && navExpanded()){ setNav(false); $("nav-toggle").focus(); }
});
window.addEventListener("resize",syncNavAria);
syncNavAria();

paint(); render(); gameReady=true;
let audioCtx = null;
let noiseNode = null;

function stopSound() {
  if (noiseNode) {
    noiseNode.disconnect();
    noiseNode = null;
  }
  document.querySelectorAll('.sound-controls button').forEach(b => b.classList.remove('active'));
}

function toggleSound(type) {
  stopSound();
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();

  const bufferSize = 2 * audioCtx.sampleRate;
  const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const output = noiseBuffer.getChannelData(0);
  let lastOut = 0.0;

  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    if (type === 'brown') {
      output[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = output[i];
      output[i] *= 3.5;
    } else {
      output[i] = white * 0.15;
    }
  }

  noiseNode = audioCtx.createBufferSource();
  noiseNode.buffer = noiseBuffer;
  noiseNode.loop = true;

  const gainNode = audioCtx.createGain();
  gainNode.gain.value = 0.25;
  noiseNode.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  noiseNode.start(0);

  document.getElementById(`btn-${type}`).classList.add('active');
}
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js');
  });
}