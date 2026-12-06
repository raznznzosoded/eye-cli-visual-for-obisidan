const {presets,normalize,sample,hash,gazeTarget,blinkAt,fieldPoint,chooseGlyph,cloudCoordinates,farVisibility,impactWave,localHighlight,glitchOffset,rainbowEnvelope,mapOffset,mapField,dirtGlyph,eyeScale,browField}=require('./eye');
// Conservative bounds include the whole monospace glyph and its displaced sampling space.
function clearOfEye(x,y,width,height,pose,s,wave,t){for(let dx=-width;dx<=width+.000001;dx+=width||1)for(let dy=-height;dy<=height+.000001;dy+=height||1){const p=fieldPoint(x+dx,y+dy,wave,t);if(sample(p.x,p.y,pose,s).region!=='outside')return false}return true}
function rgb(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))}
function color(hex,light,alpha=1){const c=rgb(hex).map(v=>Math.round(v*Math.max(0,Math.min(1,light))));return `rgba(${c.join(',')},${alpha})`}
function irisColor(base,highlight,light){const a=rgb(base),b=rgb(highlight),mix=Math.max(0,light-.42)*.8;return `rgb(${a.map((v,i)=>Math.round(v*(.45+light*.55)*(1-mix)+b[i]*mix)).join(',')})`}
function rainbowColor(original,hue,amount,light){const parts=original.slice(original.indexOf('(')+1,-1).split(','),base=parts.slice(0,3).map(Number),h=((hue%1)+1)%1*6;const c=[0,4,2].map(n=>Math.max(0,Math.min(1,Math.abs((h+n)%6-3)-1)));const channels=base.map((v,i)=>Math.round(v*(1-amount)+c[i]*255*(.55+.45*light)*amount));return parts.length===4?`rgba(${channels.join(',')},${parts[3]})`:`rgb(${channels.join(',')})`}
class EyeDisplay {
 constructor(root,settings,onChange){
  this.root=root; this.settings=normalize(settings); this.onChange=onChange; this.pose={x:0,y:0,blink:0}; this.target={x:0,y:0}; this.last=0; this.nextLook=0; this.nextBlink=3; this.blinkStart=null; this.visible=true; this.running=false; this.lastPointer=0;
  this.doc=root.ownerDocument;this.win=this.doc.defaultView;
  root.innerHTML=''; root.classList.add('ascii-eye-shell');
  this.canvas=this.doc.createElement('canvas');this.canvas.className='ascii-eye-canvas';this.canvas.setAttribute('aria-label','Анимированный глаз из символов');root.appendChild(this.canvas);
  this.button=this.doc.createElement('button');this.button.className='ascii-eye-toggle';this.button.textContent='+';this.button.setAttribute('aria-label','Открыть настройки');this.button.setAttribute('aria-expanded','false');root.appendChild(this.button);
  this.panel=this.doc.createElement('div');this.panel.className='ascii-eye-panel';this.panel.hidden=true;root.appendChild(this.panel);
  this.button.onclick=()=>{this.panel.hidden=!this.panel.hidden;this.button.textContent=this.panel.hidden?'+':'−';this.button.setAttribute('aria-expanded',String(!this.panel.hidden));this.button.setAttribute('aria-label',this.panel.hidden?'Открыть настройки':'Закрыть настройки')};
  this.buildPanel();
  this.pointer=e=>{if(this.settings.mode!=='pointer')return; const win=this.root.ownerDocument.defaultView; this.target=gazeTarget(e.clientX,e.clientY,win.innerWidth,win.innerHeight);this.lastPointer=this.win.performance.now()};
  this.doc=root.ownerDocument;this.doc.addEventListener('pointermove',this.pointer,{passive:true});this.doc.addEventListener('pointerdown',this.pointer,{passive:true});
  this.visibility=()=>this.updateRunning();this.doc.addEventListener('visibilitychange',this.visibility);
  this.resize=new this.win.ResizeObserver(()=>{this.needsMeasure=true;if(this.running){this.measure();this.draw()}});this.resize.observe(root);
  this.intersection=new this.win.IntersectionObserver(entries=>{this.visible=entries[0].isIntersecting;this.updateRunning()});this.intersection.observe(root);
  this.measure();this.updateRunning();
 }
 buildPanel(){
  this.panel.innerHTML=''; this.controls={}; const select=(title,key,opts)=>{const label=this.doc.createElement('label');label.textContent=title;const el=this.doc.createElement('select');this.controls[key]=el;for(const [v,t] of opts){const o=this.doc.createElement('option');o.value=v;o.textContent=t;el.appendChild(o)}el.value=this.settings[key];el.onchange=()=>{if(key==='preset')this.settings=normalize({...this.settings,...presets[el.value],preset:el.value});else this.settings=normalize({...this.settings,[key]:el.value});this.changed();this.syncControls()};label.appendChild(el);this.panel.appendChild(label)};
  select('Пресет','preset',[['blue','Голубой'],['crimson','Красный'],['dusk','Спокойный'],['aurora','Аврора'],['ember','Угли'],['violet','Аметист'],['ocean','Океан'],['gold','Золото'],['rose','Роза'],['frost','Иней']]);
  select('Взгляд','mode',[['auto','Автономный'],['pointer','За указателем']]);
  select('Скорость','speed',[['slow','Медленная'],['medium','Средняя']]);
  const slider=(parent,key,title)=>{const label=this.doc.createElement('label');label.textContent=title;const input=this.doc.createElement('input');this.controls[key]=input;input.type='range';input.min='0';input.max='100';input.value=this.settings[key];input.oninput=()=>{this.settings[key]=+input.value;this.changed()};label.appendChild(input);parent.appendChild(label)};
  slider(this.panel,'tension','Напряжение');
  for(const [key,title] of [['iris','Радужка'],['accent','Акцент'],['sclera','Белок'],['background','Фон']]){const label=this.doc.createElement('label');label.textContent=title;const input=this.doc.createElement('input');this.controls[key]=input;input.type='color';input.value=this.settings[key];input.oninput=()=>{this.settings[key]=input.value;this.changed()};label.appendChild(input);this.panel.appendChild(label)}
  const density=this.doc.createElement('label');density.textContent='Плотность символов';const range=this.doc.createElement('input');this.controls.density=range;range.type='range';range.min='70';range.max='160';range.value=this.settings.density;range.oninput=()=>{this.settings.density=+range.value;this.changed()};density.appendChild(range);this.panel.appendChild(density);
  for(const [key,title] of [['fieldDensity','Плотность окружения'],['fiberDensity','Плотность волокон'],['glow','Свечение'],['cloudStretch','Растяжение облаков'],['farCloud','Видимость дальних облаков'],['impact','Сила импульса'],['localGlow','Локальное свечение'],['glitch','Глитч'],['colorGlitch','Цветной глитч'],['cornerSharpness','Острота уголков']]){const label=this.doc.createElement('label');label.textContent=title;const input=this.doc.createElement('input');this.controls[key]=input;input.type='range';input.min='0';input.max=key==='glitch'||key==='colorGlitch'?'200':'100';input.value=this.settings[key];input.oninput=()=>{this.settings[key]=+input.value;this.changed()};label.appendChild(input);this.panel.appendChild(label)}
  const geometry=this.doc.createElement('details'),summary=this.doc.createElement('summary');summary.textContent='Форма глаза';geometry.appendChild(summary);for(const [key,title] of [['eyeLength','Длина глаза'],['leftCornerHeight','Высота левого уголка'],['rightCornerHeight','Высота правого уголка']])slider(geometry,key,title);this.panel.appendChild(geometry);
  slider(geometry,'lashes','Ресницы');for(const [key,title] of [['browIntensity','Бровь: видимость'],['browBlur','Бровь: мягкость'],['browScatter','Бровь: рассеянность']])slider(geometry,key,title);
  const background=this.doc.createElement('details'),backgroundSummary=this.doc.createElement('summary');backgroundSummary.textContent='Фон';background.appendChild(backgroundSummary);this.panel.appendChild(background);
  for(const key of ['background','fieldDensity','cloudStretch','farCloud'])background.appendChild(this.controls[key].parentElement);
  slider(background,'dirt','Грязь');
  const mapLabel=this.doc.createElement('label'),mapCheck=this.doc.createElement('input');mapLabel.textContent='Облачная карта';mapCheck.type='checkbox';mapCheck.checked=this.settings.mapEnabled;this.controls.mapEnabled=mapCheck;mapCheck.onchange=()=>{this.settings.mapEnabled=mapCheck.checked;this.changed()};mapLabel.appendChild(mapCheck);background.appendChild(mapLabel);
  for(const [key,title] of [['mapSpeed','Скорость карты'],['mapVisibility','Видимость карты'],['mapSoftness','Мягкость краёв карты']])slider(background,key,title);
  select('Направление карты','mapDirection',[['left','Влево'],['right','Вправо'],['up','Вверх'],['down','Вниз']]);background.appendChild(this.controls.mapDirection.parentElement);
  const blink=this.doc.createElement('label');blink.textContent='Моргание';const check=this.doc.createElement('input');this.controls.blink=check;check.type='checkbox';check.checked=this.settings.blink;check.onchange=()=>{this.settings.blink=check.checked;this.changed()};blink.appendChild(check);this.panel.appendChild(blink);
  const rainbow=this.doc.createElement('button');rainbow.textContent='Радуга глаза';rainbow.type='button';rainbow.onclick=()=>this.triggerRainbow();this.panel.appendChild(rainbow);
  const note=this.doc.createElement('div');note.className='ascii-eye-note';note.textContent='Указатель отслеживается только внутри окна. На сенсорном экране доступно касание; автономный режим работает без указателя.';this.panel.appendChild(note);
 }
 syncControls(){for(const [key,input] of Object.entries(this.controls)){if(input.type==='checkbox')input.checked=this.settings[key];else input.value=String(this.settings[key])}}
 changed(){this.settings=normalize(this.settings);this.onChange({...this.settings});if(this.running)this.draw()}
 triggerRainbow(){this.rainbowTime=this.time||0;this.rainbowStart=this.rainbowTime;this.rainbowLast=this.running&&this.win?this.win.performance.now():null}
 measure(){const rect=this.root.getBoundingClientRect();this.width=Math.max(1,rect.width);this.height=Math.max(1,rect.height);const dpr=Math.min(this.win.devicePixelRatio||1,2,Math.sqrt(4000000/(this.width*this.height)),16384/this.width,16384/this.height);this.canvas.width=Math.max(1,Math.round(this.width*dpr));this.canvas.height=Math.max(1,Math.round(this.height*dpr));this.ctx=this.canvas.getContext('2d');this.ctx.setTransform(this.canvas.width/this.width,0,0,this.canvas.height/this.height,0,0);this.needsMeasure=false}
 updateRunning(){const should=this.visible&&!this.doc.hidden&&this.root.isConnected;if(should&&!this.running){this.running=true;this.last=null;this.lastFrame=null;if(this.rainbowStart!=null)this.rainbowLast=this.win.performance.now();if(this.needsMeasure)this.measure();this.raf=this.win.requestAnimationFrame(t=>this.tick(t))}else if(!should&&this.running){if(this.rainbowStart!=null&&this.rainbowLast!=null)this.rainbowTime+=Math.max(0,(this.win.performance.now()-this.rainbowLast)/1000);this.rainbowLast=null;this.running=false;this.win.cancelAnimationFrame(this.raf)}}
 tick(ms){if(!this.running)return;if(this.lastFrame!==null&&ms-this.lastFrame<1000/30){this.raf=this.win.requestAnimationFrame(t=>this.tick(t));return}this.lastFrame=ms;const dt=this.last!==null?Math.min((ms-this.last)/1000,.08):0;this.last=ms;this.time=(this.time||0)+dt;const t=this.time;
  const movement=mapOffset(dt,this.settings.mapSpeed,this.settings.mapDirection);this.mapPosition??={x:0,y:0};this.mapPosition.x+=movement.x;this.mapPosition.y+=movement.y;
  if(this.settings.mode==='auto'&&t>=this.nextLook){this.target={x:Math.random()*1.7-.85,y:Math.random()*1.5-.75};this.nextLook=t+(this.settings.speed==='slow'?2.8:1.3)+Math.random()*2.5}
  const ease=1-Math.exp(-dt*(this.settings.speed==='slow'?1.5:2.8));this.pose.x+=(this.target.x-this.pose.x)*ease;this.pose.y+=(this.target.y-this.pose.y)*ease;
  if(this.settings.blink&&t>=this.nextBlink){this.blinkStart=t;this.nextBlink=t+3+Math.random()*5}this.pose.blink=this.settings.blink&&this.blinkStart!==null?blinkAt(t-this.blinkStart):0;
  if(this.rainbowStart!=null){if(this.rainbowLast!=null)this.rainbowTime+=Math.max(0,(ms-this.rainbowLast)/1000);this.rainbowLast=ms}
  this.draw();this.raf=this.win.requestAnimationFrame(t=>this.tick(t));
 }
 draw(){if(!this.running||!this.ctx)return;const ctx=this.ctx,w=this.width,h=this.height,s=this.settings;ctx.fillStyle=s.background;ctx.fillRect(0,0,w,h);
  const cols=s.density, cw=w/cols, font=Math.max(4,cw*1.52), rows=Math.max(1,Math.min(Math.ceil(h/(font*.9)),Math.floor(24000/cols))), ch=h/rows;ctx.font=`bold ${font}px monospace`;ctx.textBaseline='middle';
  const scale=eyeScale(w,h,s),t=this.time||0, age=t-this.blinkStart;
  const progress=this.rainbowStart==null?0:((this.rainbowTime??t)-this.rainbowStart)/8;
  const wave=s.blink&&this.blinkStart!==null?impactWave(age,s.impact):0, rainbow=rainbowEnvelope(progress);
  // Integrating the parabolic envelope gives a smooth start and stop to hue motion.
  const rainbowPhase=4*(3*progress*progress-2*progress*progress*progress);
  if(this.rainbowStart!=null&&progress>=1)this.rainbowStart=null;
  // The graph is drawn on its own world grid behind every other layer.
  if(s.mapEnabled&&s.mapVisibility){const offset=this.mapPosition||{x:0,y:0},stepX=cw,stepY=ch,ox=offset.x*scale,oy=offset.y*scale;for(let row=Math.floor(-oy/stepY)-1;row<Math.ceil((h-oy)/stepY)+1;row++)for(let col=Math.floor(-ox/stepX)-1;col<Math.ceil((w-ox)/stepX)+1;col++){const px=col*stepX+ox,py=row*stepY+oy;const value=mapField(col*stepX/scale,row*stepY/scale,s.mapSoftness);if(value<.12)continue;if(!clearOfEye((px-w/2+cw*.5)/scale,(py-h/2)/scale,cw*.65/scale,font*.6/scale,this.pose,s,wave,t))continue;ctx.fillStyle=color(s.iris,.35+value*.45,s.mapVisibility/100*.7);ctx.fillText(value>.75?'+':value>.35?'-':'.',px,py)}}
  // One soft light wash, then crisp glyphs; avoids per-glyph shadow cost.
  if(s.glow){const g=ctx.createRadialGradient(w*.49,h*.47,0,w*.49,h*.47,scale*1.35);g.addColorStop(0,color(s.iris,.50,s.glow/220));g.addColorStop(.55,color(s.accent,.35,s.glow/350));g.addColorStop(1,color(s.background,0,0));ctx.fillStyle=g;ctx.fillRect(0,0,w,h)}
  for(let row=0;row<rows;row++){let previous=null;const py=(row+.5)*ch,shift=glitchOffset(row,t,s.glitch),colorShift=glitchOffset(row+113,t+7.13,s.colorGlitch,true),start=shift?Math.floor(hash(Math.floor(row/2),Math.floor(t*8)+9)*cols*.8):0,colorStart=colorShift?Math.floor(hash(Math.floor(row/2)+113,Math.floor(t*8)+19)*cols*.8):0;for(let col=0;col<cols;col++){const px=(col+.5)*cw,baseX=(px-w/2)/scale,baseY=(py-h/2)/scale;const p=fieldPoint(baseX,baseY,wave,t),x=p.x,y=p.y;const n=hash(col,row), a=sample(x,y,this.pose,s);let shade,light,char;
   if(a.region==='outside') {const dirt=dirtGlyph(col,row,s.dirt);const cp=cloudCoordinates(x,y,s.cloudStretch);const cloud=Math.sin(cp.x*7+cp.y*9+t*.17)+Math.sin(cp.x*15-cp.y*7-t*.09)+Math.sin(cp.y*21+cp.x*3);const threshold=(s.fieldDensity/100)*farVisibility(x,y,s.farCloud)*Math.min(1,.30+Math.max(0,cloud)*.42);const brow=browField(x,y,this.pose,s); if(!dirt&&!brow&&n>=threshold)continue;const fleck=cloud>1.1&&n>threshold*.56;shade=dirt?s.sclera:brow?s.accent:fleck&&n>threshold*.85?s.sclera:n>threshold*.62?s.accent:s.iris;light=dirt?.55:brow?.72*brow:fleck?.65+Math.min(.35,cloud*.12):.22+Math.max(0,cloud)*.15+n*.16;char=dirt|| (brow?'-':chooseGlyph(Math.min(.98,.15+Math.max(0,cloud)*.3),Math.atan2(y,x),n));}
   else if(a.region==='lash'){shade=s.iris;light=.7*a.light;char=x<0?'\\':'/';}
   else if(a.region==='lid'){if(n>.75)continue;shade=s.iris;light=a.upper?.10+a.light*(.35-.25*s.tension/100):.15+a.light*.35;char=a.upper?'_':'-';}
   else if(a.region==='pupil'){if(a.light<.09)continue;shade=s.sclera;light=a.light;char='*'}
   else if(a.region==='sclera'){shade=s.sclera;light=(.12+.88*a.light)*(.9+n*.1);char=a.light<.45?'.':n<.17?'.':n<.37?':':n<.58?'+':n<.77?'*':n<.9?'x':'-';}
   else {const angle=Math.atan2(y-this.pose.y*.1+.015,x-this.pose.x*.22-.035);shade=a.glint>.35?s.sclera:a.accent?s.accent:s.iris;light=(.32+.68*a.light)*(.96+n*.04);const tone=Math.max(0,Math.min(1,.22+a.light*(.50+s.fiberDensity/180)));const direction=Math.abs(Math.cos(angle))>.8?'-':Math.abs(Math.sin(angle))>.8?'|':Math.sin(angle)*Math.cos(angle)>0?'\\':'/';char=tone>.65?direction:chooseGlyph(tone,angle,.45);}
   const colored=colorShift&&col>=colorStart&&col<colorStart+cols*.18;const drawX=px+(shift&&col>=start&&col<start+cols*.18?shift*scale*.24:0)+(colored?colorShift*scale*.24:0);if(a.region==='outside'&&(dirtGlyph(col,row,s.dirt)||browField(x,y,this.pose,s))&&!clearOfEye((drawX-w/2+cw*.5)/scale,(py-h/2)/scale,cw*.65/scale,font*.6/scale,this.pose,s,wave,t))continue;let glyphColor=a.region==='iris'?irisColor(shade,s.sclera,light):color(shade,light);
   if(rainbow&&a.region==='iris'&&a.glint<.35)glyphColor=rainbowColor(glyphColor,(Math.atan2(y-this.pose.y*.1+.015,x-this.pose.x*.22-.035)/(2*Math.PI)+rainbowPhase),rainbow,light);
   if(colored)glyphColor=rainbowColor(glyphColor,hash(row,Math.floor(t*8)),s.colorGlitch/200,1);ctx.fillStyle=glyphColor;ctx.fillText(char,drawX,py);
   const highlight=s.localGlow&&previous&&previous.col===col-1&&Math.abs(drawX-previous.x-cw)<.01&&previous.cloud===(a.region==='outside')?localHighlight(col,row,s.localGlow):0;
   if(highlight){
    // Elliptical, bounded falloff around two glyphs actually drawn this frame.
    ctx.save();ctx.translate((previous.x+drawX)/2,py);ctx.scale(cw*3,ch*.8);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,color(shade,1,highlight*.36));g.addColorStop(.4,color(shade,1,highlight*.16));g.addColorStop(1,color(shade,1,0));ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
    ctx.save();ctx.shadowColor=color(shade,1,highlight*.9);ctx.shadowBlur=cw*1.5;ctx.fillStyle=previous.color;ctx.fillText(previous.char,previous.x,py);ctx.fillStyle=glyphColor;ctx.fillText(char,drawX,py);ctx.restore();previous=null;
   }else previous={col,x:drawX,char,color:glyphColor,cloud:a.region==='outside'};
  }}
 }
 destroy(){this.running=false;this.win.cancelAnimationFrame(this.raf);this.resize.disconnect();this.intersection.disconnect();this.doc.removeEventListener('visibilitychange',this.visibility);this.doc.removeEventListener('pointermove',this.pointer);this.doc.removeEventListener('pointerdown',this.pointer);this.root.innerHTML=''}
}
module.exports={EyeDisplay,rainbowColor,clearOfEye};