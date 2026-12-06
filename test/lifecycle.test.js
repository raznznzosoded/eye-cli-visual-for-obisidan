const test=require('node:test');
const assert=require('node:assert/strict');
const Module=require('node:module');
const {EyeDisplay}=require('../src/view');

function environment(width=300,height=600){
 const frames=new Map();let id=0, draws=0;
 const ctx={setTransform(){},save(){},restore(){},translate(){},scale(){},fillRect(){draws++},fillText(){},createRadialGradient(){return {addColorStop(){}}}};
 const win={devicePixelRatio:1.5,innerWidth:1000,innerHeight:800,performance:{now:()=>0},requestAnimationFrame(fn){frames.set(++id,fn);return id},cancelAnimationFrame(n){frames.delete(n)}};
 class Observer{constructor(cb){this.cb=cb} observe(){} disconnect(){} }
 win.ResizeObserver=win.IntersectionObserver=Observer;
 const doc={defaultView:win,hidden:false,addEventListener(){},removeEventListener(){},createElement(tag){return element(tag)}};
 function element(tag){return {tag,ownerDocument:doc,isConnected:true,children:[],attributes:{},classList:{add(){}},setAttribute(k,v){this.attributes[k]=v},focus(){doc.activeElement=this},appendChild(c){this.children.push(c)},getBoundingClientRect(){return {width,height}},getContext(){return ctx},set innerHTML(v){if(v==='')this.children=[]}}}
 global.document=doc;global.window=win;global.ResizeObserver=Observer;global.IntersectionObserver=Observer;global.requestAnimationFrame=win.requestAnimationFrame;global.cancelAnimationFrame=win.cancelAnimationFrame;
 const root=element('root');
 return {root,doc,win,frames,get draws(){return draws},frame(t){const [key,fn]=frames.entries().next().value;frames.delete(key);fn(t)}};
}

test('animation uses the owning window and caps rendering frequency',()=>{
 const e=environment();const d=new EyeDisplay(e.root,{},()=>{});let draws=0;d.draw=()=>draws++;
 global.requestAnimationFrame=()=>{throw Error('wrong window')};
 for(let t=0;t<=100;t+=10)e.frame(t);
 assert.ok(draws<=4,`drew ${draws} times in 100ms`);d.destroy();
});
test('rainbow uses uncapped visible elapsed time and pauses when hidden',()=>{
 const e=environment();let now=0;e.win.performance.now=()=>now;const d=new EyeDisplay(e.root,{},()=>{});e.frame(0);d.triggerRainbow();now=4000;e.frame(now);assert.ok(d.rainbowStart!==null);assert.ok(d.rainbowTime>=4);d.intersection.cb([{isIntersecting:false}]);now=14000;d.intersection.cb([{isIntersecting:true}]);e.frame(now);assert.ok(d.rainbowTime<4.1);now=18001;e.frame(now);assert.equal(d.rainbowStart,null);d.destroy();
});
test('startup does not schedule an imaginary blink',()=>{
 const e=environment();const d=new EyeDisplay(e.root,{},()=>{});assert.equal(d.blinkStart,null);e.frame(0);e.frame(100);assert.equal(d.pose.blink,0);d.destroy();
});
test('canvas uses owner window pixel ratio and resumes after being hidden',()=>{
 const e=environment();global.window={devicePixelRatio:2};const d=new EyeDisplay(e.root,{},()=>{});assert.equal(d.canvas.width,450);d.intersection.cb([{isIntersecting:false}]);d.resize.cb();assert.equal(e.frames.size,0);d.intersection.cb([{isIntersecting:true}]);assert.equal(e.frames.size,1);e.frame(10);assert.ok(e.draws>0);d.destroy();
});
test('tall panes bound grid work',()=>{
 const e=environment(100,100000);const d=new EyeDisplay(e.root,{density:160},()=>{});let calls=0;d.ctx.fillText=()=>calls++;d.draw();
 assert.ok(calls<30000,`rendered ${calls} glyphs`);d.destroy();
});
test('hidden views do not draw from resize or settings',()=>{
 const e=environment();const d=new EyeDisplay(e.root,{},()=>{});d.intersection.cb([{isIntersecting:false}]);const before=e.draws;d.resize.cb();d.changed();assert.equal(e.draws,before);d.destroy();
});

function pluginHarness(){
 class Plugin{};class ItemView{constructor(leaf){this.contentEl=leaf.contentEl}}
 const original=Module._load;Module._load=function(name,...args){if(name==='obsidian')return {Plugin,ItemView};return original.call(this,name,...args)};
 let EyePlugin;try{delete require.cache[require.resolve('../src/main')];EyePlugin=require('../src/main')}finally{Module._load=original}
 const plugin=new EyePlugin();let factory;
 plugin.loadData=async()=>({});plugin.registerView=(name,fn)=>factory=fn;plugin.addRibbonIcon=()=>{};plugin.addCommand=()=>{};plugin.app={workspace:{getLeavesOfType:()=>[]}};
 return {plugin,get factory(){return factory}};
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
test('fresh installation defaults to English',async()=>{
 const {plugin}=pluginHarness();plugin.loadData=async()=>null;await plugin.onload();assert.equal(plugin.settings.language,'en');await plugin.onunload();
});
test('legacy saved data without a language remains Russian',async()=>{
 for(const data of [{},{density:111}]){const {plugin}=pluginHarness();plugin.loadData=async()=>data;await plugin.onload();assert.equal(plugin.settings.language,'ru');await plugin.onunload()}
});
test('fresh installation persists a changed language across reloads',async()=>{
 const {plugin}=pluginHarness();let disk=null;plugin.loadData=async()=>disk;plugin.saveData=async value=>{disk=value};await plugin.onload();plugin.updateSettings({...plugin.settings,language:'ru'});await plugin.onunload();assert.equal(disk.language,'ru');await plugin.onload();assert.equal(plugin.settings.language,'ru');await plugin.onunload();
});
test('legacy mood is migrated to durable tension on load',async()=>{
 const {plugin}=pluginHarness();let disk={mood:'tense',iris:'#123456'};plugin.loadData=async()=>disk;plugin.saveData=async value=>{disk=value};await plugin.onload();await plugin.onunload();assert.equal(disk.tension,100);assert.equal(disk.iris,'#123456');assert.equal(disk.mood,undefined);
});
test('settings writes coalesce while one save is in flight and retain latest',async()=>{
 const {plugin}=pluginHarness();let release;const writes=[];plugin.saveData=s=>{writes.push(s);return writes.length===1?new Promise(r=>release=r):Promise.resolve()};await plugin.onload();
 plugin.updateSettings({density:100});await sleep(300);for(let n=101;n<=120;n++)plugin.updateSettings({density:n});await sleep(300);assert.equal(writes.length,1);release();await sleep(350);assert.equal(writes.length,2);assert.equal(writes[1].density,120);await plugin.onunload();
});
test('a failed save is handled and a later update can be persisted',async()=>{
 const {plugin}=pluginHarness();let writes=0;plugin.saveData=async()=>{if(++writes===1)throw Error('disk')};await plugin.onload();const old=console.error;console.error=()=>{};try{plugin.updateSettings({density:100});await sleep(350);plugin.updateSettings({density:110});await sleep(350);assert.equal(writes,2);await plugin.onunload()}finally{console.error=old}
});
test('unload flushes latest pending settings',async()=>{
 const {plugin}=pluginHarness();const writes=[];plugin.saveData=async s=>writes.push(s);await plugin.onload();plugin.updateSettings({density:111});await plugin.onunload();assert.equal(writes.length,1);assert.equal(writes[0].density,111);
});
test('unload preserves existing workspace leaves while flushing settings',async()=>{
 const {plugin}=pluginHarness();let detached=0,disk;const leaves=[{view:{},detach(){detached++}},{view:{},detach(){detached++}}];plugin.app.workspace.getLeavesOfType=()=>leaves;plugin.saveData=async s=>disk=s;await plugin.onload();plugin.updateSettings({density:111});await plugin.onunload();assert.equal(detached,0);assert.equal(disk.density,111);
});
test('black background override persists across presets without losing chosen color',async()=>{
 const e=environment();let saved;const d=new EyeDisplay(e.root,{background:'#123456'},s=>saved=s);
 const check=d.controls.blackBackground;assert.ok(check);assert.ok(d.panel.children.some(n=>n.children.some(c=>c&&c.textContent==='Всегда чёрный фон'&&c.children.includes(check))));check.checked=true;check.onchange();assert.equal(saved.blackBackground,true);assert.equal(saved.background,'#123456');
 d.controls.preset.value='crimson';d.controls.preset.onchange();assert.equal(saved.blackBackground,true);
 const {plugin}=pluginHarness();let disk;plugin.saveData=async s=>disk=s;await plugin.onload();plugin.updateSettings(saved);await plugin.onunload();plugin.loadData=async()=>disk;await plugin.onload();assert.equal(plugin.settings.blackBackground,true);await plugin.onunload();d.destroy();
});
test('rain controls are labelled and persist independently',async()=>{
 const e=environment();let saved;const d=new EyeDisplay(e.root,{},s=>saved=s);
 for(const [key,label,value] of [['rainDensity','Плотность дождя',81],['rainVisibility','Видимость дождя',37]]){const input=d.controls[key];assert.ok(d.panel.children.some(n=>n.children.some(c=>c&&c.textContent===label&&c.children.includes(input))));input.value=String(value);input.oninput();assert.equal(saved[key],value)}
 const {plugin}=pluginHarness();let disk;plugin.saveData=async s=>disk=s;await plugin.onload();plugin.updateSettings(saved);await plugin.onunload();plugin.loadData=async()=>disk;await plugin.onload();assert.equal(plugin.settings.rainDensity,81);assert.equal(plugin.settings.rainVisibility,37);await plugin.onunload();d.destroy();
});
test('new sliders update independently and survive persistence',async()=>{
 const e=environment();let saved;const d=new EyeDisplay(e.root,{},s=>saved=s);
 const labels=d.panel.children;const names=['Растяжение облаков','Видимость дальних облаков','Сила импульса','Локальное свечение','Глитч'];
 const keys=['cloudStretch','farCloud','impact','localGlow','glitch'];
 for(let i=0;i<names.length;i++){const label=labels.find(x=>x.textContent===names[i]);assert.ok(label);const input=label.children[0];input.value=String(i*20);input.oninput();for(let j=0;j<=i;j++)assert.equal(saved[keys[j]],j*20)}
 const {plugin}=pluginHarness();let disk;plugin.saveData=async s=>disk=s;await plugin.onload();plugin.updateSettings(saved);await plugin.onunload();plugin.loadData=async()=>disk;await plugin.onload();for(let i=0;i<keys.length;i++)assert.equal(plugin.settings[keys[i]],i*20);await plugin.onunload();d.destroy();
});
test('new controls persist independently while rainbow never saves settings',()=>{
 const e=environment();let saved=[],d=new EyeDisplay(e.root,{iris:'#123456'},s=>saved.push(s));
 for(const [name,value,key] of [['Глитч','175','glitch'],['Цветной глитч','160','colorGlitch'],['Острота уголков','90','cornerSharpness']]){const input=d.panel.children.find(x=>x.textContent===name).children[0];input.value=value;input.oninput();assert.equal(saved.at(-1)[key],+value)}
 const mood=d.panel.children.find(x=>x.textContent==='Напряжение').children[0];mood.value='75';mood.oninput();assert.equal(saved.at(-1).tension,75);assert.equal(saved.at(-1).glitch,175);assert.equal(saved.at(-1).colorGlitch,160);
 const geometry=d.panel.children.find(x=>x.tag==='details');assert.ok(geometry);assert.ok(!geometry.open);for(const [name,key,value] of [['Длина глаза','eyeLength',25],['Высота левого уголка','leftCornerHeight',70],['Высота правого уголка','rightCornerHeight',20]]){const input=geometry.children.find(x=>x.textContent===name).children[0];input.value=String(value);input.oninput();assert.equal(saved.at(-1)[key],value)}
 const count=saved.length;d.panel.children.find(x=>x.textContent==='Радуга глаза').onclick();assert.equal(saved.length,count);assert.equal(d.settings.iris,'#123456');
 d.intersection.cb([{isIntersecting:false}]);assert.equal(e.frames.size,0);d.destroy();assert.equal(e.frames.size,0);
});
test('closing and reopening the same view removes its root',async()=>{
 const e=environment();const harness=pluginHarness();const {plugin}=harness;plugin.saveData=async()=>{};await plugin.onload();const content=e.doc.createElement('div');content.createDiv=function(){const child=e.doc.createElement('div');child.remove=()=>{this.children=this.children.filter(x=>x!==child)};this.children.push(child);return child};
 const view=harness.factory({contentEl:content});await view.onOpen();await view.onClose();await view.onOpen();assert.equal(content.children.length,1);await view.onClose();await plugin.onunload();
});
test('language switch updates both views without rebuilding and persists',async()=>{
 const a=environment(), b=environment(), {plugin}=pluginHarness();let disk;plugin.saveData=async s=>disk=s;await plugin.onload();
 const source={},other={}, d1=new EyeDisplay(a.root,plugin.settings,s=>plugin.updateSettings(s,source)),d2=new EyeDisplay(b.root,plugin.settings,s=>plugin.updateSettings(s,other));source.display=d1;other.display=d2;plugin.app.workspace.getLeavesOfType=()=>[{view:source},{view:other}];
 const geometry=d2.panel.children.find(x=>x.tag==='details');geometry.open=true;const input=d2.controls.eyeLength;d1.button.onclick();
 assert.ok(d1.languageButton);d1.languageButton.onclick();
 assert.equal(d1.settings.language,'en');assert.equal(d2.settings.language,'en');assert.equal(d2.controls.eyeLength,input);assert.equal(geometry.open,true);assert.equal(d1.panel.hidden,false);
 const find=(node,child)=>node?.children.find(n=>n?.children.includes(child))||node?.children.map(n=>find(n,child)).find(Boolean);assert.equal(find(d2.panel,input).textContent,'Eye length');assert.equal(d2.controls.preset.children[0].textContent,'Blue');
 plugin.app.workspace.getLeavesOfType=()=>[];await plugin.onunload();assert.equal(disk.language,'en');plugin.loadData=async()=>disk;plugin.app.workspace.getLeavesOfType=()=>[];await plugin.onload();assert.equal(plugin.settings.language,'en');await plugin.onunload();d1.destroy();d2.destroy();
});
test('every control label and option translates in place in both directions',()=>{
 const {english}=require('../src/i18n');const e=environment(),d=new EyeDisplay(e.root,{},()=>{});const walk=(n,fn)=>{if(!n)return;fn(n);for(const c of n.children)walk(c,fn)};
 const visible=[];walk(d.panel,n=>{if(n.textContent&&n!==d.languageButton)visible.push(n)});for(const n of visible)assert.ok(english[n.textContent],`missing translation: ${n.textContent}`);
 const original=visible.map(n=>n.textContent),input=d.controls.eyeLength;input.focus();d.languageButton.onclick();assert.equal(e.doc.activeElement,input);visible.forEach((n,i)=>assert.equal(n.textContent,english[original[i]]));assert.equal(d.canvas.attributes['aria-label'],'Animated ASCII eye');assert.equal(d.button.attributes['aria-label'],'Open settings');assert.equal(d.languageButton.attributes.title,'Переключить язык на русский');
 d.languageButton.onclick();visible.forEach((n,i)=>assert.equal(n.textContent,original[i]));d.destroy();
});
test('command retains host prefix during repeated language changes and localizes on reload',async()=>{
 for(const sameObject of [true,false]){
  const {plugin}=pluginHarness();let command,registered,disk={language:'ru'};const attrs={};
  plugin.loadData=async()=>disk;plugin.saveData=async value=>{disk=value};plugin.addRibbonIcon=(icon,title)=>{attrs.title=title;return {setAttribute:(k,v)=>attrs[k]=v}};
  plugin.addCommand=c=>{command={...c};registered=sameObject?c:{...c};registered.name='ASCII Eye: '+c.name;return registered};
  await plugin.onload();assert.deepEqual([command.id,command.name],['open','Открыть глаз']);
  for(const language of ['en','ru','en']){plugin.updateSettings({...plugin.settings,language});assert.equal(registered.name,'ASCII Eye: Открыть глаз');assert.equal(attrs['aria-label'],language==='en'?'Open ASCII Eye':'Открыть ASCII Eye')}
  await plugin.onunload();await plugin.onload();assert.deepEqual([command.id,command.name,registered.name],['open','Open eye','ASCII Eye: Open eye']);await plugin.onunload();
 }
});
test('cross-view updates and preset changes retain geometry section and control identity',async()=>{
 const e=environment(),{plugin}=pluginHarness();plugin.saveData=async()=>{};await plugin.onload();
 const source={}, d=new EyeDisplay(e.root,{},()=>{});plugin.app.workspace.getLeavesOfType=()=>[{view:source},{view:{display:d}}];
 const geometry=d.panel.children.find(x=>x.tag==='details');geometry.open=true;const focused=d.controls.eyeLength;
 plugin.updateSettings({eyeLength:80,iris:'#123456'},source);
 assert.equal(d.panel.children.find(x=>x.tag==='details'),geometry);assert.equal(geometry.open,true);assert.equal(d.controls.eyeLength,focused);assert.equal(focused.value,'80');
 const preset=d.controls.preset;preset.value='gold';preset.onchange();assert.equal(d.controls.preset,preset);assert.equal(d.panel.children.find(x=>x.tag==='details'),geometry);assert.equal(geometry.open,true);assert.equal(d.controls.iris.value,d.settings.iris);
 d.destroy();plugin.app.workspace.getLeavesOfType=()=>[];await plugin.onunload();
});
