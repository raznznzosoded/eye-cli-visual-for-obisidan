const test=require('node:test');
const assert=require('node:assert/strict');
const {presets,normalize,cloudCoordinates,farVisibility,impactWave,localHighlight,glitchOffset}=require('../src/eye');

test('ten palettes preserve the original presets and migrate old settings',()=>{
 assert.equal(Object.keys(presets).length,10);
 assert.deepEqual(presets.blue,{iris:'#29bfff',accent:'#3347ec',sclera:'#d4f5ff',background:'#020714'});
 assert.equal(presets.crimson.iris,'#d52a42');assert.equal(presets.dusk.iris,'#9a8da8');
 const s=normalize({preset:'blue',density:98,iris:'#123456'});assert.equal(s.iris,'#123456');assert.equal(s.density,98);
 for(const k of ['cloudStretch','farCloud','impact','localGlow']){assert.equal(typeof s[k],'number');assert.equal(normalize({[k]:-10})[k],0);assert.equal(normalize({[k]:110})[k],100)}
});
test('stretch changes only cloud horizontal coordinates',()=>{
 const a=cloudCoordinates(2,1,0),b=cloudCoordinates(2,1,100);assert.ok(b.x<a.x);assert.equal(a.y,b.y);
});
test('far visibility fades smoothly with distance and reaches distant clouds',()=>{
 assert.equal(farVisibility(0,0,0),1);assert.ok(farVisibility(3,0,100)>farVisibility(3,0,0));assert.ok(farVisibility(2,0,0)>farVisibility(3,0,0));
});
test('impact controls blink bounce and vanishes when disabled',()=>{
 assert.equal(impactWave(.2,0),0);assert.notEqual(impactWave(.2,100),0);assert.equal(impactWave(2,100),0);
});
test('glitch is deterministic, intermittent, local and zero disables it',()=>{
 let active=0,quiet=0;for(let frame=0;frame<100;frame++)for(let row=0;row<50;row++){assert.equal(glitchOffset(row,frame/10,0),0);const a=glitchOffset(row,frame/10,100);assert.equal(a,glitchOffset(row,frame/10,100));a?active++:quiet++;}assert.ok(active>0&&quiet>active*10);
 assert.equal(normalize({glitch:120}).glitch,100);assert.equal(normalize({glitch:-1}).glitch,0);
});
test('local glow selects sparse pairs independently and obeys intensity',()=>{
 assert.equal(localHighlight(12,9,0),0);let found=0;for(let y=0;y<100;y++)for(let x=0;x<100;x++)if(localHighlight(x,y,100))found++;assert.ok(found>10&&found<1000);
});
