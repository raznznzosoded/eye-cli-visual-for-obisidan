const test=require('node:test');
const assert=require('node:assert/strict');
const {normalize,mapOffset,mapField,dirtGlyph,sample}=require('../src/eye');
const {EyeDisplay}=require('../src/view');
test('changing map direction does not jump its accumulated position',()=>{const d=Object.create(EyeDisplay.prototype);Object.assign(d,{running:true,lastFrame:null,last:0,time:0,nextLook:999,nextBlink:999,blinkStart:null,target:{x:0,y:0},pose:{x:0,y:0,blink:0},settings:normalize({mapSpeed:100,mapDirection:'left',blink:false}),win:{requestAnimationFrame(){return 1}},draw(){}});d.tick(50);const before=d.mapPosition.x;assert.ok(before<0);d.settings.mapDirection='right';d.tick(100);assert.ok(d.mapPosition.x>before);assert.ok(Math.abs(d.mapPosition.x)<1e-10)});
test('map rendering is behind eye glyphs and disabled map paints none',()=>{function draw(enabled){const marks=[];const ctx={fillRect(){},fillText(char,x,y){marks.push({char,x,y,color:this.fillStyle})}};const d=Object.create(EyeDisplay.prototype);Object.assign(d,{running:true,ctx,width:800,height:500,settings:normalize({mapEnabled:enabled,mapVisibility:100,glow:0,fieldDensity:0,lashes:0}),pose:{x:0,y:0,blink:0},time:0,blinkStart:null});d.draw();return marks}const plain=draw(false),mapped=draw(true);assert.ok(mapped.length>plain.length);assert.deepEqual(mapped.slice(-plain.length),plain);});
test('fully tense eye retains a visible iris and pupil',()=>{const s=normalize({tension:100});let iris=0,pupil=0;for(let x=-.6;x<.6;x+=.01)for(let y=-.4;y<.4;y+=.01){const a=sample(x,y,{x:0,y:0,blink:0},s);if(a.region==='iris'&&a.light>.3)iris++;if(a.region==='pupil')pupil++}assert.ok(iris>500);assert.ok(pupil>200)});
test('optional eyebrow defaults off and clamps its independent controls',()=>{const d=normalize({});assert.equal(d.browIntensity,0);const s=normalize({browIntensity:200,browBlur:-4,browScatter:37});assert.deepEqual([s.browIntensity,s.browBlur,s.browScatter],[100,0,37]);});
test('background settings preserve old values and validate new controls',()=>{
 const s=normalize({fieldDensity:24,glow:73,localGlow:48,dirt:140,mapEnabled:true,mapSpeed:500,mapDirection:'left',mapVisibility:40,mapSoftness:80,lashes:70});
 assert.deepEqual([s.fieldDensity,s.glow,s.localGlow,s.dirt,s.mapEnabled,s.mapSpeed,s.mapDirection,s.mapVisibility,s.mapSoftness,s.lashes],[24,73,48,100,true,100,'left',40,80,70]);
 assert.equal(normalize({mapDirection:'invalid'}).mapDirection,'left');
});
test('map translates in selected direction at controlled speed independently of gaze',()=>{
 assert.deepEqual(mapOffset(10,0,'left'),{x:0,y:0});
 assert.ok(mapOffset(10,50,'left').x<0);assert.ok(mapOffset(10,100,'left').x<mapOffset(10,50,'left').x);
 assert.ok(mapOffset(10,50,'right').x>0);assert.ok(mapOffset(10,50,'up').y<0);assert.ok(mapOffset(10,50,'down').y>0);
 assert.equal(mapField(.2,.3,0),mapField(.2,.3,0));
});
test('dirt is composed only of bounded tiny glyph clusters and is disabled at zero',()=>{
 for(let y=-20;y<20;y++)for(let x=-30;x<30;x++)assert.equal(dirtGlyph(x,y,0),null);
 let hits=0;for(let y=-100;y<100;y++)for(let x=-100;x<100;x++)if(dirtGlyph(x,y,100))hits++;
 assert.ok(hits>0&&hits<2000);
});
test('eyelashes stay outside the aperture and follow blinking',()=>{
 const s=normalize({lashes:100,tension:100});let lash=0,moved=0;
 for(let x=-1.1;x<1.1;x+=.01)for(let y=-.6;y<.3;y+=.01){const a=sample(x,y,{x:0,y:0,blink:0},s),b=sample(x,y,{x:0,y:0,blink:0},normalize({...s,lashes:0}));if(a.region==='lash'){lash++;if(sample(x,y,{x:0,y:0,blink:.9},s).region!=='lash')moved++;assert.ok(!['iris','pupil','sclera'].includes(b.region));}}
 assert.ok(lash>10);assert.ok(moved>10);
});
