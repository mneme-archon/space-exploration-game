{
class Audio {
 constructor(){this.muted=false;this.ctx=null;this.lastHum=0;}
 unlock(){try{this.ctx??=new AudioContext();if(this.ctx.state==='suspended')this.ctx.resume();}catch{}}
 tone(f=440,d=.15,type='sine',volume=.07){if(this.muted||!this.ctx)return;const t=this.ctx.currentTime;const o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.65,t+d);g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(this.ctx.destination);o.start(t);o.stop(t+d);}
 play(kind){if(kind==='scan')this.tone(850,.4);if(kind==='alarm')this.tone(170,.3,'sawtooth',.035);if(kind==='discover'){[0,150,300].forEach((delay,i)=>setTimeout(()=>this.tone(450+i*220,.4),delay));}if(kind==='jump')this.tone(120,.8,'triangle');}
 hum(time){if(time-this.lastHum>.13){this.lastHum=time;this.tone(70,.16,'triangle',.035);}}
}
globalThis.AstralModules.Audio=Audio;
}
