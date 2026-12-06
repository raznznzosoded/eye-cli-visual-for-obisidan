const test=require('node:test');
const assert=require('node:assert/strict');
const {EyeDisplay}=require('../src/view');
const {normalize,sample}=require('../src/eye');
function render(localGlow,glitch=0){
 const marks=[], gradients=[];const ctx={fillRect(){},fillText(char,x,y){marks.push({char,x,y,color:this.fillStyle})},save(){},restore(){},translate(){},scale(){},createRadialGradient(){const stops=[];gradients.push(stops);return {addColorStop(pos,color){stops.push({pos,color})}}}};
 const display=Object.create(EyeDisplay.prototype);Object.assign(display,{running:true,ctx,width:800,height:500,settings:normalize({glow:0,localGlow,glitch,fieldDensity:100}),pose:{x:0,y:0,blink:0},time:1.2,blinkStart:null});display.draw();return {marks,gradients};
}
test('local glow illuminates real contiguous glyph pairs in eye and clouds with soft falloff',()=>{
 const base=render(0), lit=render(100);assert.equal(base.gradients.length,0);assert.ok(lit.gradients.length>10);
 assert.ok(lit.gradients.every(stops=>stops.length>=3&&stops.at(-1).color.endsWith(',0)')));
 const originals=new Set(base.marks.map(m=>JSON.stringify(m)));
 const repeats=lit.marks.filter(m=>originals.has(JSON.stringify(m)));
 const counts=new Map();for(const m of repeats){const k=JSON.stringify(m);counts.set(k,(counts.get(k)||0)+1)}
 const highlighted=repeats.filter(m=>counts.get(JSON.stringify(m))>1);
 let eye=0,cloud=0;for(const m of highlighted){const region=sample((m.x-400)/392,(m.y-250)/392,{x:0,y:0,blink:0},normalize()).region;region==='outside'?cloud++:eye++}
 assert.ok(eye>4&&cloud>4,`highlighted eye=${eye}, cloud=${cloud}`);
 for(const m of highlighted){assert.ok(highlighted.some(n=>n.y===m.y&&Math.abs(Math.abs(n.x-m.x)-800/150)<.001),'highlight must have adjacent glyph')}
});
