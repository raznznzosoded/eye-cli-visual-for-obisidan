const test=require('node:test');
const assert=require('node:assert/strict');
const {normalize,sample,rainGlyph}=require('../src/eye');

test('pointed corners monotonically add aperture across geometry and blink',()=>{
 for(const geometry of [{},{eyeLength:0,leftCornerHeight:0,rightCornerHeight:100},{eyeLength:100,cornerSharpness:100,tension:100}]) for(const blink of [0,.5,.9]){
  const pose={x:0,y:0,blink}, settings=[0,25,50,100].map(cornerPoints=>normalize({...geometry,cornerPoints,lashes:0}));
  const inside=(x,y,s)=>['sclera','iris','pupil'].includes(sample(x,y,pose,s).region);
  let added=0;
  for(let x=-1.5;x<=1.5;x+=.01)for(let y=-.6;y<=.6;y+=.01){let was=false;for(const s of settings){const now=inside(x,y,s);assert.ok(!was||now,`lost aperture at ${x}, ${y}`);was=now}if(!inside(x,y,settings[0])&&inside(x,y,settings[3]))added++}
  assert.ok(added>5,`no meaningful extension for blink ${blink}`);
 }
});

test('black background override paints black but preserves other drawing',()=>{
 const {EyeDisplay}=require('../src/view');
 function render(blackBackground){const fills=[],marks=[];const ctx={fillRect(){fills.push(this.fillStyle)},fillText(){marks.push(1)}};const d=Object.create(EyeDisplay.prototype);Object.assign(d,{running:true,ctx,width:760,height:420,settings:normalize({background:'#123456',blackBackground,glow:0,fieldDensity:0}),pose:{x:0,y:0,blink:0},time:0,blinkStart:null});d.draw();return {fills,marks}}
 assert.equal(normalize({}).blackBackground,false);assert.equal(render(true).fills[0],'#000000');assert.equal(render(false).fills[0],'#123456');assert.ok(render(true).marks.length>0);
});
test('rain defaults preserve existing appearance and normalizes controls',()=>{
 const s=normalize({rainEnabled:true,rainSpeed:400,rainDensity:-4,rainVisibility:50,cornerPoints:200});
 assert.equal(normalize({}).rainEnabled,false);assert.equal(normalize({}).cornerPoints,0);
 assert.equal(s.rainEnabled,true);assert.equal(s.rainSpeed,100);assert.equal(s.rainDensity,0);assert.equal(s.rainVisibility,50);assert.equal(s.cornerPoints,100);
});

test('rain density and visibility affect rendered glyphs independently',()=>{
 const {EyeDisplay}=require('../src/view');
 function rain(density,visibility){let marks=[];const ctx={fillRect(){},fillText(char){if(this.fillStyle.endsWith(`,${visibility/100})`))marks.push(char)}};const d=Object.create(EyeDisplay.prototype);Object.assign(d,{running:true,ctx,width:760,height:420,settings:normalize({rainEnabled:true,rainDensity:density,rainVisibility:visibility,glow:0,fieldDensity:0}),pose:{x:0,y:0,blink:0},time:0,rainTime:5,rainPhase:42,blinkStart:null});d.draw();return marks.length}
 assert.equal(rain(0,37),0);assert.equal(rain(100,0),0);assert.ok(rain(100,37)>rain(25,37));assert.ok(rain(100,37)>0);
});
test('rain tail fully leaves viewport before wrapping',()=>{
 const hash=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
 const col=0,rows=50,length=5+Math.floor(hash(col,902)*9),period=rows+2*length+8,rate=.65+hash(col,903)*.7;
 assert.ok(length>8);
 const phase=(period-.001-hash(col,904)*period)/rate;
 for(let row=0;row<rows;row++)assert.equal(rainGlyph(col,row,0,rows,100,phase),null,`tail remains on row ${row}`);
});

test('rain produces asynchronous moving columns with fading tails',()=>{
 const glyphs=[];for(let col=0;col<30;col++)for(let row=0;row<50;row++){const a=rainGlyph(col,row,0,50,100,50),b=rainGlyph(col,row,1,50,100,50);if(a)glyphs.push(a);if(a?.char!==b?.char||a?.light!==b?.light)glyphs.changed=true}
 assert.ok(glyphs.length>0);assert.ok(glyphs.changed);assert.ok(glyphs.some(g=>g.light>.9));assert.ok(glyphs.some(g=>g.light<.5));
 assert.equal(rainGlyph(1,1,0,50,0,50),null);
});


test('corner extension reserves viewport room without changing pixel core scale',()=>{
 const {eyeScale}=require('../src/eye');
 for(const [w,h] of [[760,420],[300,600],[1200,300]])for(const eyeLength of [0,50,100]){
  const a=normalize({eyeLength,cornerPoints:0}),b=normalize({eyeLength,cornerPoints:100});
  assert.equal(eyeScale(w,h,a),eyeScale(w,h,b));
  assert.ok(eyeScale(w,h,b)*(.96+(eyeLength-50)*.004+.3)<=w*.5);
 }
});

test('changing rain speed preserves current stream positions and pause freezes phase',()=>{
 const {EyeDisplay}=require('../src/view');
 const d=Object.create(EyeDisplay.prototype);Object.assign(d,{running:true,last:null,lastFrame:null,time:0,settings:normalize({rainSpeed:0,blink:false}),pose:{x:0,y:0},target:{x:0,y:0},nextLook:Infinity,nextBlink:Infinity,win:{requestAnimationFrame:()=>0,cancelAnimationFrame:()=>{}},draw(){}});
 d.tick(1000);d.tick(11000);const before=d.rainPhase;assert.ok(before>0);
 d.settings.rainSpeed=100;d.draw();assert.equal(d.rainPhase,before);
 d.tick(12000);assert.ok(Math.abs(d.rainPhase-before-15)<1e-9);
 d.visible=false;d.doc={hidden:false};d.root={isConnected:true};d.updateRunning();d.tick(30000);assert.equal(d.rainPhase,before+15);
 d.visible=true;d.updateRunning();d.tick(40000);assert.equal(d.rainPhase,before+15);
});
