const presets = {
 blue:{iris:'#29bfff',accent:'#3347ec',sclera:'#d4f5ff',background:'#020714'},
 crimson:{iris:'#d52a42',accent:'#51d9c6',sclera:'#f2d5ce',background:'#0b0307'},
 dusk:{iris:'#9a8da8',accent:'#7e96b0',sclera:'#ded7d4',background:'#090a10'}
};
const defaults={preset:'blue',...presets.blue,mode:'auto',speed:'slow',density:120,blink:true};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function normalize(raw={}) {
 if (!raw || typeof raw!=='object') raw={};
 const preset=Object.hasOwn(presets,raw.preset)?raw.preset:defaults.preset;
 const result={...defaults,...presets[preset],preset};
 for(const k of ['iris','accent','sclera','background']) if(typeof raw[k]==='string' && /^#[0-9a-f]{6}$/i.test(raw[k])) result[k]=raw[k];
 if(['auto','pointer'].includes(raw.mode)) result.mode=raw.mode;
 if(['slow','medium'].includes(raw.speed)) result.speed=raw.speed;
 if(typeof raw.density==='number' && Number.isFinite(raw.density)) result.density=clamp(Math.round(raw.density),70,160);
 if(typeof raw.blink==='boolean') result.blink=raw.blink;
 return result;
}
function gazeTarget(x,y,w,h){return {x:clamp((x/Math.max(1,w))*2-1,-1,1),y:clamp((y/Math.max(1,h))*2-1,-1,1)}}
function blinkAt(t){if(t<0||t>.24)return 0;return Math.sin(Math.PI*t/.24)**0.7}
function hash(x,y){const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)}
function sample(x,y,pose,s){
 // The almond is broad and asymmetrical; coordinates use the half-width as unit.
 const arch=Math.sqrt(Math.max(0,1-(x/0.96)**2));
 const center=-0.025+0.035*x; const upper=center-.38*arch*(1-pose.blink); const lower=center+.32*arch*(1-pose.blink);
 if(Math.abs(x)>=.96 || y<upper || y>lower) return {region:'outside',light:0};
 const ix=pose.x*.22, iy=pose.y*.10-.015;
 const dx=x-ix,dy=y-iy; const r=Math.hypot(dx,dy); const angle=Math.atan2(dy,dx);
 if(r<.16){const glint=Math.exp(-((dx+.048)**2+(dy+.058)**2)/.0012);return {region:'pupil',light:glint};}
 if(r<.39){const fibers=.5+.5*Math.sin(angle*43+Math.sin(angle*17)*2.1+r*25);const fine=.5+.5*Math.sin(angle*91-r*45);const ring=Math.sin(r*46+angle*3);return {region:'iris',light:clamp(.24+fibers*.35+fine*.15+ring*.09,0,1),accent:fibers<.32};}
 return {region:'sclera',light:clamp(.75-.45*Math.abs(x)-.3*Math.abs(y)+.12*Math.sin(x*34+y*22),.2,1)};
}
module.exports={presets,defaults,normalize,gazeTarget,blinkAt,sample,hash,clamp};