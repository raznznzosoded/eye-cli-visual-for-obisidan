const test=require('node:test');
const assert=require('node:assert/strict');
const {EyeDisplay}=require('../src/view');
const {normalize,sample,fieldPoint}=require('../src/eye');
function render(settings={},blinkStart=null){
 const marks=[];const ctx={fillRect(){},fillText(char,x,y){marks.push({char,x,y,color:this.fillStyle})},createRadialGradient(){return {addColorStop(){}}}};
 const display=Object.create(EyeDisplay.prototype);Object.assign(display,{running:true,ctx,width:800,height:500,settings:normalize({glow:0,...settings}),pose:{x:0,y:0,blink:0},time:.1,blinkStart});display.draw();return marks;
}
test('fiber density changes iris but not sclera marks',()=>{
 const low=render({fiberDensity:0}), high=render({fiberDensity:100});
 const scale=Math.min(800*.49,500*.88), pose={x:0,y:0,blink:0}, s=normalize();
 const region=m=>sample((m.x-400)/scale,(m.y-250)/scale,pose,s).region;
 assert.deepEqual(low.filter(m=>region(m)==='sclera'),high.filter(m=>region(m)==='sclera'));
 assert.notDeepEqual(low.filter(m=>region(m)==='iris'),high.filter(m=>region(m)==='iris'));
});
test('no blink exists at startup',()=>{
 assert.deepEqual(render({},null),render({},-100));
});
test('default atmosphere includes accent-colored marks',()=>{
 const marks=render({iris:'#00ff00',accent:'#ff0000',sclera:'#0000ff'});
 assert.ok(marks.some(m=>/^rgba\([1-9]\d*,0,0,1\)$/.test(m.color)));
});
test('zero field wave avoids radial calculations',()=>{
 const original=Math.hypot;let calls=0;Math.hypot=(...args)=>{calls++;return original(...args)};
 try{assert.deepEqual(fieldPoint(.7,.5,0,1),{x:.7,y:.5});assert.equal(calls,0)}finally{Math.hypot=original}
});
