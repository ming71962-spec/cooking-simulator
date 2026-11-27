"use strict";

/* ============ audio (restrained Chinese ink-wash soundscape) ============ */
let AC=null,master=null,sndOn=true,nBuf=null;
function ac(){
  if(!AC){
    AC=new (window.AudioContext||window.webkitAudioContext)();
    master=AC.createGain();master.gain.value=.32;master.connect(AC.destination);
    // reusable soft pink-ish noise buffer (1.2s)
    const len=Math.floor(AC.sampleRate*1.2);
    nBuf=AC.createBuffer(1,len,AC.sampleRate);
    const dt=nBuf.getChannelData(0);
    let b0=0,b1=0,b2=0;
    for(let i=0;i<len;i++){
      const w=Math.random()*2-1;
      b0=.997*b0+w*.029; b1=.985*b1+w*.032; b2=.950*b2+w*.048;
      dt[i]=(b0+b1+b2+w*.12)*0.45;
    }
  }
  if(AC.state==="suspended")AC.resume();
  return AC;
}
function playNoise(dur,type,fStart,fEnd,q,peak,atk,delay){
  if(!sndOn)return;
  try{
    const c=ac(),t=c.currentTime+(delay||0);
    const src=c.createBufferSource();src.buffer=nBuf;
    const fl=c.createBiquadFilter();fl.type=type||"lowpass";fl.Q.value=q||1;
    fl.frequency.setValueAtTime(fStart,t);
    if(fEnd&&fEnd!==fStart)fl.frequency.exponentialRampToValueAtTime(fEnd,t+dur);
    const gn=c.createGain();
    gn.gain.setValueAtTime(.0001,t);
    gn.gain.linearRampToValueAtTime(peak,t+(atk||.015));
    gn.gain.exponentialRampToValueAtTime(.0001,t+dur);
    src.connect(fl);fl.connect(gn);gn.connect(master);
    src.start(t,Math.random()*0.2,dur+.02);
  }catch(e){}
}
// 1. 落墨：水滴入水微升韵 + 宣纸轻触晕开
function sInk(){
  if(!sndOn)return;
  try{
    const c=ac(),t=c.currentTime;
    const o=c.createOscillator(),fl=c.createBiquadFilter(),gn=c.createGain();
    o.type="sine";
    o.frequency.setValueAtTime(245,t);
    o.frequency.exponentialRampToValueAtTime(340,t+.095);
    fl.type="lowpass";fl.frequency.value=850;
    gn.gain.setValueAtTime(.0001,t);
    gn.gain.linearRampToValueAtTime(.11,t+.012);
    gn.gain.exponentialRampToValueAtTime(.0001,t+.18);
    o.connect(fl);fl.connect(gn);gn.connect(master);
    o.start(t);o.stop(t+.2);
    playNoise(.17,"bandpass",520,380,1.2,.055,.025,0);
  }catch(e){}
}
// 2. 落印：温润木章轻按宣纸（换菜 / 随机 / 加菜 / 复制）
function sStamp(){
  if(!sndOn)return;
  try{
    const c=ac(),t=c.currentTime;
    const o=c.createOscillator(),fl=c.createBiquadFilter(),gn=c.createGain();
    o.type="sine";
    o.frequency.setValueAtTime(195,t);
    o.frequency.exponentialRampToValueAtTime(118,t+.065);
    fl.type="lowpass";fl.frequency.value=620;
    gn.gain.setValueAtTime(.0001,t);
    gn.gain.linearRampToValueAtTime(.16,t+.006);
    gn.gain.exponentialRampToValueAtTime(.0001,t+.085);
    o.connect(fl);fl.connect(gn);gn.connect(master);
    o.start(t);o.stop(t+.1);
    playNoise(.048,"lowpass",560,260,.9,.11,.004,0);
  }catch(e){}
}
// 3. 古琴泛音：温润低通扫频拨弦（仅用于开启音效、随机一桌落定）
const PENTA=[293.7,329.6,392.0,440.0,523.3];
let lastNote=-1;
function sChime(){
  if(!sndOn)return;
  try{
    const c=ac(),t=c.currentTime;
    let idx=Math.floor(Math.random()*PENTA.length);
    if(idx===lastNote)idx=(idx+1)%PENTA.length;
    lastNote=idx;
    const f=PENTA[idx];
    const o1=c.createOscillator(),o2=c.createOscillator(),fl=c.createBiquadFilter(),gn=c.createGain();
    o1.type="triangle";o1.frequency.value=f;
    o2.type="sine";o2.frequency.value=f*2;
    const g2=c.createGain();g2.gain.value=.22;
    fl.type="lowpass";
    fl.frequency.setValueAtTime(1350,t);
    fl.frequency.exponentialRampToValueAtTime(340,t+.58);
    gn.gain.setValueAtTime(.0001,t);
    gn.gain.linearRampToValueAtTime(.11,t+.012);
    gn.gain.exponentialRampToValueAtTime(.0001,t+.78);
    o1.connect(fl);o2.connect(g2);g2.connect(fl);fl.connect(gn);gn.connect(master);
    o1.start(t);o2.start(t);o1.stop(t+.82);o2.stop(t+.82);
  }catch(e){}
}
// 4. 开火：低沉温热灶膛燃起 + 微弱木炭爆裂
function sFire(){
  if(!sndOn)return;
  try{
    const c=ac(),t=c.currentTime;
    // warm ignition whoosh (lowpass swells up then softens)
    const src=c.createBufferSource();src.buffer=nBuf;
    const fl=c.createBiquadFilter();fl.type="lowpass";fl.Q.value=.75;
    fl.frequency.setValueAtTime(180,t);
    fl.frequency.exponentialRampToValueAtTime(880,t+.14);
    fl.frequency.exponentialRampToValueAtTime(240,t+.68);
    const gn=c.createGain();
    gn.gain.setValueAtTime(.0001,t);
    gn.gain.linearRampToValueAtTime(.28,t+.07);
    gn.gain.exponentialRampToValueAtTime(.0001,t+.70);
    src.connect(fl);fl.connect(gn);gn.connect(master);
    src.start(t,0,.72);
    // soft low hearth thump
    const o=c.createOscillator(),og=c.createGain();
    o.type="sine";o.frequency.setValueAtTime(82,t);o.frequency.exponentialRampToValueAtTime(46,t+.32);
    og.gain.setValueAtTime(.0001,t);og.gain.linearRampToValueAtTime(.17,t+.025);og.gain.exponentialRampToValueAtTime(.0001,t+.34);
    o.connect(og);og.connect(master);o.start(t);o.stop(t+.36);
    // subtle ember crackles
    playNoise(.022,"bandpass",2100,1400,2.4,.05,.003,.11);
    playNoise(.018,"bandpass",2500,1600,2.6,.038,.003,.23);
  }catch(e){}
}
