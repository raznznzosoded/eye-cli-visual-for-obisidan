const test=require('node:test');
const assert=require('node:assert/strict');
const {normalize,fieldPoint,chooseGlyph,sample}=require('../src/eye');
test('iris fills the aperture with bright, varied radial fibers',()=>{
 const pose={x:0,y:0,blink:0}, s=normalize();
 assert.equal(sample(.43,0,pose,s).region,'iris');
 const lights=Array.from({length:80},(_,i)=>{const a=i*Math.PI*2/80;return sample(.29*Math.cos(a),.29*Math.sin(a)-.015,pose,s).light});
 assert.ok(Math.max(...lights)>.9);
 assert.ok(Math.max(...lights)-Math.min(...lights)>.5);
});
test('new artistic controls validate and survive normalization',()=>{
 const s=normalize({fieldDensity:84,fiberDensity:73,glow:45});
 assert.deepEqual([s.fieldDensity,s.fiberDensity,s.glow],[84,73,45]);
 assert.deepEqual([normalize({fieldDensity:500,fiberDensity:-1,glow:Infinity}).fieldDensity,normalize({fiberDensity:-1}).fiberDensity],[100,0]);
});
test('blink displaces the surrounding field and the motion is bounded',()=>{
 const open=fieldPoint(.7,.5,0,1), closed=fieldPoint(.7,.5,1,1);
 assert.notDeepEqual(open,closed);
 assert.ok(Math.hypot(closed.x-.7,closed.y-.5)<.2);
});
test('tone and structure select meaningful punctuation glyphs',()=>{
 const found=new Set();
 for(const angle of [0,Math.PI/2,Math.PI/4]) for(let i=0;i<100;i++) found.add(chooseGlyph(i/100,angle,i/100));
 for(const c of '.-_*') assert.ok(found.has(c),`missing ${c}`);
});
