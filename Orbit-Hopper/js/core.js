const cv=document.getElementById('c'),g=cv.getContext('2d');
let W,H,D,PW,PX,lowFx=false;
function rs(){D=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;PW=Math.min(W,480);PX=(W-PW)/2;cv.width=W*D;cv.height=H*D;g.setTransform(D,0,0,D,0,0)}
addEventListener('resize',rs);rs();
const R=(a,b)=>a+Math.random()*(b-a);
function readStoredNumber(key,fallback=0){
  try{
    const value=Number(localStorage.getItem(key));
    return Number.isFinite(value)&&value>=0?value:fallback;
  }catch(e){return fallback}
}
let best=readStoredNumber('oh_best');
let ac=null,muted=false,total=readStoredNumber('oh_gems'),paused=false,items=[],gems=0,shield=0,wm=false,sdkMute=false,mt=0,mi=0,runs=0,newBest=false,owned=[0],sel=0;
const SKINS=[{n:'Gold',c:'#ffd84a',p:0},{n:'Mint',c:'#00ffc8',p:15},{n:'Pink',c:'#ff6bd6',p:40},{n:'Ice',c:'#9be7ff',p:80},{n:'Lava',c:'#ff7a2f',p:150}],PENT=[262,294,330,392,440,392,330,294];
try{
  const savedOwned=JSON.parse(localStorage.getItem('oh_own')||'[0]');
  if(Array.isArray(savedOwned)){
    owned=[...new Set(savedOwned.filter(i=>Number.isInteger(i)&&i>=0&&i<SKINS.length))];
    if(!owned.includes(0))owned.unshift(0);
  }
  const savedSelection=Number(localStorage.getItem('oh_sel'));
  sel=owned.includes(savedSelection)?savedSelection:0;
}catch(e){owned=[0];sel=0}
function saveShop(){try{localStorage.setItem('oh_own',JSON.stringify(owned));localStorage.setItem('oh_sel',sel);localStorage.setItem('oh_gems',total)}catch(e){}}
function beep(f,d,tp,vol){if(muted||sdkMute)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),v=ac.createGain();o.type=tp||'sine';o.frequency.value=f;v.gain.value=vol||.08;v.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(v);v.connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}}