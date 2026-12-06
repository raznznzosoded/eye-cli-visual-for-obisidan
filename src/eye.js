const presets = {
 blue:{iris:'#29bfff',accent:'#3347ec',sclera:'#d4f5ff',background:'#020714'},
 crimson:{iris:'#d52a42',accent:'#51d9c6',sclera:'#f2d5ce',background:'#0b0307'},
 dusk:{iris:'#9a8da8',accent:'#7e96b0',sclera:'#ded7d4',background:'#090a10'},
 aurora:{iris:'#4ed9b0',accent:'#805fe8',sclera:'#d5fff1',background:'#03130f'},
 ember:{iris:'#ff873d',accent:'#d43c39',sclera:'#ffe5bf',background:'#160905'},
 violet:{iris:'#ac78ff',accent:'#eb75c6',sclera:'#f5e1ff',background:'#10071a'},
 ocean:{iris:'#248fba',accent:'#43dfd0',sclera:'#d3faf5',background:'#03101a'},
 gold:{iris:'#e9bb55',accent:'#a8833d',sclera:'#fff1ca',background:'#141006'},
 rose:{iris:'#f481a2',accent:'#a95582',sclera:'#ffe2ec',background:'#180912'},
 frost:{iris:'#9bc9ef',accent:'#718bd7',sclera:'#f1f8ff',background:'#08101b'}
};
const defaults={preset:'blue',...presets.blue,mode:'auto',speed:'slow',density:150,fieldDensity:58,fiberDensity:70,glow:35,cloudStretch:0,farCloud:100,impact:100,localGlow:0,glitch:0,colorGlitch:0,cornerSharpness:50,mood:'calm',blink:true};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function normalize(raw={}) {
 if (!raw || typeof raw!=='object') raw={};
 const preset=Object.hasOwn(presets,raw.preset)?raw.preset:defaults.preset;
 const result={...defaults,...presets[preset],preset};
 for(const k of ['iris','accent','sclera','background']) if(typeof raw[k]==='string' && /^#[0-9a-f]{6}$/i.test(raw[k])) result[k]=raw[k];
 if(['auto','pointer'].includes(raw.mode)) result.mode=raw.mode;
 if(['slow','medium'].includes(raw.speed)) result.speed=raw.speed;
 if(typeof raw.density==='number' && Number.isFinite(raw.density)) result.density=clamp(Math.round(raw.density),70,160);
 for(const k of ['fieldDensity','fiberDensity','glow','cloudStretch','farCloud','impact','localGlow','cornerSharpness']) if(typeof raw[k]==='number'&&Number.isFinite(raw[k])) result[k]=clamp(Math.round(raw[k]),0,100);
 for(const k of ['glitch','colorGlitch']) if(typeof raw[k]==='number'&&Number.isFinite(raw[k])) result[k]=clamp(Math.round(raw[k]),0,200);
 if(['calm','tense'].includes(raw.mood)) result.mood=raw.mood;
 if(typeof raw.blink==='boolean') result.blink=raw.blink;
 return result;
}
function gazeTarget(x,y,w,h){return {x:clamp((x/Math.max(1,w))*2-1,-1,1),y:clamp((y/Math.max(1,h))*2-1,-1,1)}}
function blinkAt(t){if(t<0||t>.24)return 0;return Math.sin(Math.PI*t/.24)**0.7}
function hash(x,y){const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)}
function cloudCoordinates(x,y,stretch){return {x:x/(1+stretch/100*2),y}}
function farVisibility(x,y,amount){const r=Math.hypot(x,y),d=Math.max(0,r-1);return Math.exp(-d*d*(1-amount/100)*.65)}
function impactWave(age,amount){return age>=0&&age<1.6?amount/100*Math.exp(-age*2)*Math.sin(age*10):0}
function localHighlight(col,row,amount){return hash(Math.floor(col/2)+197,row+31)>.985?amount/100:0}
function glitchOffset(row,t,amount,colored=false){if(!amount)return 0;const epoch=Math.floor(t*8);if(hash(epoch,13)<(colored?.58:.78))return 0;const band=Math.floor(row/2);return hash(band,epoch+73)>(colored?.88:.95)?(hash(band+4,epoch)-.5)*amount/100:0}
function rainbowEnvelope(progress){return progress>0&&progress<1?4*progress*(1-progress):0}
function sample(x,y,pose,s){
 // The almond is broad and asymmetrical; coordinates use the half-width as unit.
 const arch=Math.max(0,1-(x/0.96)**2)**(.25+(s.cornerSharpness??50)*.005);
 const aperture=(1-pose.blink)*(s.mood==='tense'?.78:1);
 const center=-0.025+0.08*x+.025*Math.sin(x*4); const upper=center-(.39+.045*x)*arch*aperture; const lower=center+(.33-.025*x)*arch*aperture;
 if(Math.abs(x)>=.96 || y<upper || y>lower) {
  const distance=y<upper?upper-y:y-lower;
  if(Math.abs(x)<.94 && distance<.065 && distance>.008) return {region:'lid',light:clamp((1-distance/.065)*arch,0,1)};
  return {region:'outside',light:0};
 }
 const ix=pose.x*.22+.035, iy=pose.y*.10-.015;
 const dx=x-ix,dy=y-iy; const r=Math.hypot(dx,dy); const angle=Math.atan2(dy,dx);
 if(r<.16){const glint=Math.exp(-((dx+.048)**2+(dy+.058)**2)/.0012);return {region:'pupil',light:glint};}
 if(r<.46+.012*Math.sin(angle*5)+.008*Math.sin(angle*11)){
  const fibers=.5+.5*Math.sin(angle*43+Math.sin(angle*17)*2.1+r*2);
  const fine=.5+.5*Math.sin(angle*91+r*4);
  const ring=Math.sin(r*46+angle*3);
  const rim=Math.exp(-(((r-.45)/.024)**2));
  const collar=Math.exp(-(((r-.185)/.032)**2));
  const illumination=.22*Math.sin(angle)+.12*Math.cos(angle+1.1);
  const glint=Math.exp(-((dx+.105)**2+(dy+.115)**2)/.0011);
  return {region:'iris',light:clamp(.24+fibers*.45+fine*.22+ring*.10+illumination-rim*.45-collar*.16+glint*.65,0,1),accent:fibers<.25,glint};
 }
 const edge=Math.min(y-upper,lower-y);
 const shadow=.40*Math.exp(-edge/.045);
 return {region:'sclera',light:clamp(.94-.28*Math.abs(x)-.27*Math.abs(y)-shadow+.05*Math.sin(x*34+y*22),.12,1)};
}
function fieldPoint(x,y,wave,t){if(!wave)return {x,y};const r=Math.hypot(x,y)+.01;const d=clamp(wave,-1,1)*.075*Math.sin(r*8-t*5)*Math.exp(-r*.7);return {x:x+x/r*d,y:y+y/r*d};}
// Select sparse marks by tone and directional strokes by structure.
function chooseGlyph(tone,angle,noise){if(tone<.16)return '.';if(tone<.28)return Math.abs(Math.cos(angle))>.55?'-':'_';if(tone<.4)return noise>.5?':':'.';if(tone<.52)return noise>.55?'+':':';if(tone<.68)return noise>.55?'x':'+';if(tone<.82)return noise>.55?'X':'x';return noise>.7?'*':noise>.35?'#':'%';}
module.exports={presets,defaults,normalize,gazeTarget,blinkAt,sample,hash,clamp,fieldPoint,chooseGlyph,cloudCoordinates,farVisibility,impactWave,localHighlight,glitchOffset,rainbowEnvelope};