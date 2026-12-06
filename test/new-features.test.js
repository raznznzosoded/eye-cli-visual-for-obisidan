const test=require('node:test');
const assert=require('node:assert/strict');
const {normalize,sample,glitchOffset,rainbowEnvelope}=require('../src/eye');
const {EyeDisplay,rainbowColor}=require('../src/view');
test('rainbow tint preserves fractional alpha',()=>{
 assert.match(rainbowColor('rgba(10,20,30,0.25)',.4,.5,1),/^rgba\(\d+,\d+,\d+,0\.25\)$/);
 assert.match(rainbowColor('rgb(10,20,30)',.4,.5,1),/^rgb\(\d+,\d+,\d+\)$/);
});
test('new settings migrate, validate and keep independent glitch strengths',()=>{
 const s=normalize({glitch:170,iris:'#123456'});assert.equal(s.glitch,170);assert.equal(s.colorGlitch,0);assert.equal(s.cornerSharpness,50);assert.equal(s.tension,0);assert.equal(s.iris,'#123456');
 assert.equal(normalize({glitch:999,colorGlitch:999,cornerSharpness:-3,mood:'bad'}).glitch,200);
 assert.equal(normalize({colorGlitch:999}).colorGlitch,200);assert.equal(normalize({cornerSharpness:-3}).cornerSharpness,0);
 let max=0;for(let t=0;t<100;t++)for(let r=0;r<100;r++)max=Math.max(max,Math.abs(glitchOffset(r,t/10,200))-Math.abs(glitchOffset(r,t/10,100)));assert.ok(max>0);
});
test('corner sharpness and mood change the actual aperture, including during blinks',()=>{
 const pose={x:0,y:0,blink:0};const count=(s,p)=>{let n=0;for(let x=-.94;x<.94;x+=.02)for(let y=-.4;y<.4;y+=.01)if(['iris','sclera','pupil'].includes(sample(x,y,p,s).region))n++;return n};
 assert.ok(count(normalize({cornerSharpness:0}),pose)>count(normalize({cornerSharpness:100}),pose));
 assert.ok(count(normalize({mood:'calm'}),pose)>count(normalize({mood:'tense'}),pose));
 assert.ok(count(normalize({mood:'tense'}),{...pose,blink:.5})<count(normalize({mood:'tense'}),pose));
 assert.notEqual(sample(.2,0,{...pose,blink:1},normalize({mood:'tense',cornerSharpness:100})).region,'iris');
});
test('rainbow envelope rises and falls, is bounded and returns to zero',()=>{
 assert.equal(rainbowEnvelope(-1),0);assert.equal(rainbowEnvelope(0),0);assert.ok(rainbowEnvelope(.25)>0);assert.ok(rainbowEnvelope(.5)>rainbowEnvelope(.25));assert.equal(rainbowEnvelope(.25),rainbowEnvelope(.75));assert.equal(rainbowEnvelope(1),0);assert.equal(rainbowEnvelope(2),0);
});
test('rainbow trigger is transient and never changes saved palette',()=>{
 const d=Object.create(EyeDisplay.prototype);d.settings=normalize({iris:'#123456'});d.time=2;d.triggerRainbow();assert.equal(d.rainbowStart,2);d.time=3;d.triggerRainbow();assert.equal(d.rainbowStart,3);assert.equal(d.settings.iris,'#123456');
});
test('rainbow changes iris rendering only and restores it at the end',()=>{
 function render(time,start){const marks=[];const ctx={fillRect(){},fillText(char,x,y){marks.push({char,x,y,color:this.fillStyle})}};const d=Object.create(EyeDisplay.prototype);Object.assign(d,{running:true,ctx,width:800,height:500,settings:normalize({glow:0,fieldDensity:0}),pose:{x:0,y:0,blink:0},time,blinkStart:null,rainbowStart:start});d.draw();return marks}
 const base=render(4,null),peak=render(4,0),flow=render(4,.4),end=render(8,0),baselineEnd=render(8,null);
 assert.ok(peak.some((m,i)=>m.color!==flow[i].color),'iris colors flow over time');
 assert.equal(base.length,peak.length);assert.ok(base.some((m,i)=>m.color!==peak[i].color));
 for(let i=0;i<base.length;i++){const m=base[i],scale=require('../src/eye').eyeScale(800,500,normalize()),region=sample((m.x-400)/scale,(m.y-250)/scale,{x:0,y:0,blink:0},normalize()).region;if(region!=='iris')assert.equal(m.color,peak[i].color)}
 assert.deepEqual(end,baselineEnd);
});
test('colored glitch submits valid colors to a strict canvas',()=>{
 let assignments=0;const ctx={fillRect(){},fillText(){},set fillStyle(value){assert.match(value,/^(#[0-9a-f]{6}|rgb\(\d+,\d+,\d+\)|rgba\(\d+,\d+,\d+,(?:\d+(?:\.\d+)?)\))$/i);assignments++}};
 const d=Object.create(EyeDisplay.prototype);Object.assign(d,{running:true,ctx,width:800,height:500,settings:normalize({glow:0,localGlow:0,colorGlitch:200}),pose:{x:0,y:0,blink:0},time:0,blinkStart:null});for(let t=0;t<3;t+=.125){d.time=t;d.draw()}assert.ok(assignments>0);
});
test('colored glitch intensity follows its slider',()=>{
 function render(strength,t){const marks=[];const ctx={fillRect(){},fillText(char,x,y){marks.push({x,y,color:this.fillStyle})}};const d=Object.create(EyeDisplay.prototype);Object.assign(d,{running:true,ctx,width:800,height:500,settings:normalize({glow:0,fieldDensity:0,colorGlitch:strength}),pose:{x:0,y:0,blink:0},time:t,blinkStart:null});d.draw();return marks}
 let checked=false;for(let t=0;t<3;t+=.125){const base=render(0,t),low=render(1,t),high=render(200,t);const index=high.findIndex((m,i)=>m.x!==base[i].x);if(index>=0){const rgb=s=>s.match(/\d+/g).slice(0,3).map(Number),distance=(a,b)=>a.reduce((n,v,i)=>n+Math.abs(v-b[i]),0);assert.ok(distance(rgb(high[index].color),rgb(base[index].color))>distance(rgb(low[index].color),rgb(base[index].color)));checked=true;break}}assert.ok(checked);
});
test('colored glitch changes local glyph colors and horizontal positions independently',()=>{
 function render(t,settings){const marks=[];const ctx={fillRect(){},fillText(char,x,y){marks.push({char,x,y,color:this.fillStyle})}};const d=Object.create(EyeDisplay.prototype);Object.assign(d,{running:true,ctx,width:800,height:500,settings:normalize({glow:0,...settings}),pose:{x:0,y:0,blink:0},time:t,blinkStart:null});d.draw();return marks}
 let observed=false;for(let t=0;t<3;t+=.125){const normal=render(t,{}),colored=render(t,{colorGlitch:200});if(colored.some((m,i)=>m.x!==normal[i].x&&m.color!==normal[i].color)){observed=true;break}}assert.ok(observed);
});
