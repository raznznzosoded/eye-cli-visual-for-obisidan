// Run against an explicitly isolated, already-running Obsidian instance:
// OBSIDIAN_CDP=http://127.0.0.1:19378 OBSIDIAN_TEST_VAULT=/absolute/isolated/vault node test/obsidian-canvas.e2e.cjs
const assert=require('node:assert/strict');
(async()=>{
 const {OBSIDIAN_CDP:cdp,OBSIDIAN_TEST_VAULT:vault}=process.env;
 assert.ok(cdp&&vault&&vault.startsWith('/'),'set OBSIDIAN_CDP and the exact isolated OBSIDIAN_TEST_VAULT');
 const pages=await (await fetch(`${cdp}/json`)).json();
 const page=pages.find(p=>p.url.startsWith('app://'));assert.ok(page,'Obsidian page not found');
 const ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject});
 const response=new Promise((resolve,reject)=>{ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id===1)resolve(m)};ws.onerror=reject});
 const expression=`(()=>{
  if(app.vault.adapter.basePath!==${JSON.stringify(vault)})throw Error('Refusing to alter non-test vault: '+app.vault.adapter.basePath);
  const d=app.workspace.getLeavesOfType('ascii-eye-view')[0]?.view.display;if(!d)throw Error('Open the eye view first');
  cancelAnimationFrame(d.raf);d.time=20;d.pose={x:0,y:0,blink:0};d.blinkStart=null;
  Object.assign(d.settings,{glitch:0,colorGlitch:0,cornerSharpness:0,mood:'calm'});d.rainbowStart=null;
  function shot(){d.draw();return d.ctx.getImageData(0,0,d.canvas.width,d.canvas.height).data}
  function diff(a,b){let n=0;for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]||a[i+3]!==b[i+3])n++;return n}
  // Chromium may migrate the canvas after repeated readbacks, changing gradient
  // rounding by one channel value. Stabilize before capturing the baseline.
  for(let i=0;i<5;i++)shot();const base=shot(),repeat=shot();
  d.rainbowStart=20;d.rainbowTime=24;const rainbow=shot();d.rainbowTime=28.01;const restored=shot();
  const proto=CanvasRenderingContext2D.prototype,desc=Object.getOwnPropertyDescriptor(proto,'fillStyle');let invalid=[],colors=0;
  Object.defineProperty(proto,'fillStyle',{...desc,set(value){if(typeof value==='string'){colors++;if(!CSS.supports('color',value))invalid.push(value)}return desc.set.call(this,value)}});
  try{d.settings.glow=0;d.settings.localGlow=0;d.settings.colorGlitch=200;for(let t=0;t<3;t+=.125){d.time=t;d.draw()}}finally{Object.defineProperty(proto,'fillStyle',desc)}
  return {vault:app.vault.adapter.basePath,repeat:diff(base,repeat),rainbow:diff(base,rainbow),restored:diff(base,restored),ended:d.rainbowStart===null,colors,invalid:invalid.slice(0,10)};
 })()`;
 ws.send(JSON.stringify({id:1,method:'Runtime.evaluate',params:{expression,returnByValue:true}}));const result=await response;ws.close();
 if(result.result.exceptionDetails)throw Error(JSON.stringify(result.result.exceptionDetails));
 const v=result.result.result.value;console.log(JSON.stringify(v));assert.equal(v.repeat,0);assert.ok(v.rainbow>0);assert.equal(v.restored,0);assert.equal(v.ended,true);assert.ok(v.colors>0);assert.deepEqual(v.invalid,[]);
})().catch(e=>{console.error(e);process.exitCode=1});
