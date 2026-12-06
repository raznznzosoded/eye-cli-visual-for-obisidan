const test=require('node:test');const assert=require('node:assert/strict');
const {EyeDisplay}=require('../src/view');const {normalize,sample}=require('../src/eye');
test('maximum eye length fits wide and tall panes without shrinking the default',()=>{
 for(const [w,h] of [[1000,560],[600,1000],[1600,500]]){
  const draw=length=>{let marks=[];const ctx={fillRect(){},fillText(c,x,y){marks.push({x,y})}};const d=Object.create(EyeDisplay.prototype);Object.assign(d,{running:true,ctx,width:w,height:h,settings:normalize({eyeLength:length,fieldDensity:0,glow:0}),pose:{x:0,y:0,blink:0},time:0,blinkStart:null});d.draw();return marks};
  const marks=draw(100);assert.ok(Math.min(...marks.map(m=>m.x))>w*.01);assert.ok(Math.max(...marks.map(m=>m.x))<w*.99);
 }
});
test('high tension creates a flat overhanging upper edge and a deeper lower aperture',()=>{
 const s=normalize({tension:100}),p={x:0,y:0,blink:0};const open=(x,y)=>['iris','pupil','sclera'].includes(sample(x,y,p,s).region);
 assert.equal(open(0,-.2),false);assert.equal(open(0,.2),true);assert.equal(open(.4,-.17),false);
 assert.equal(sample(0,-.19,p,s).region,'lid');assert.equal(sample(0,-.23,p,s).region,'outside');
});
