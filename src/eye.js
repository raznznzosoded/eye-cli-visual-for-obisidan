const presets = {
 blue:{iris:'#29bfff',accent:'#3347ec',sclera:'#d4f5ff',background:'#020714'},
 crimson:{iris:'#d52a42',accent:'#51d9c6',sclera:'#f2d5ce',background:'#0b0307'},
 dusk:{iris:'#9a8da8',accent:'#7e96b0',sclera:'#ded7d4',background:'#090a10'},
 aurora:{iris:'#4ed9b0',accent:'#805fe8',sclera:'#d5fff1',background:'#03130f'},
 ember:{iris:'#ff873d',accent:'#d43c39',sclera:'#ffe5bf',background:'#160905'},
 violet:{iris:'#ac78ff',accent:'#eb75c6',sclera:'#f5e1ff',background:'#10071a'},
 ocean:{iris:'#248fba',accent:'#43dfd0',sclera:'#d3faf5',background:'#03101a'},
 gold:{iris:'#e9bb55',accent:'#a8833d',sclera:'#fff1ca',background:'#141006'},
 rose:{iris:'#f481a2',accent:'#a95582',sclera:'#ffe2ec',background:'#180912'},
 frost:{iris:'#9bc9ef',accent:'#718bd7',sclera:'#f1f8ff',background:'#08101b'}
};
const defaults={preset:'blue',...presets.blue,mode:'auto',speed:'slow',density:150,fieldDensity:58,fiberDensity:70,glow:35,cloudStretch:0,farCloud:100,impact:100,localGlow:0,glitch:0,colorGlitch:0,cornerSharpness:50,cornerPoints:0,tension:0,eyeLength:50,leftCornerHeight:50,rightCornerHeight:50,blink:true,dirt:0,mapEnabled:false,mapSpeed:25,mapDirection:'left',mapVisibility:45,mapSoftness:50,blackBackground:false,rainEnabled:false,rainSpeed:50,rainDensity:45,rainVisibility:50,lashes:25,browIntensity:0,browBlur:50,browScatter:50};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function normalize(raw={}) {
 if (!raw || typeof raw!=='object') raw={};
 const preset=Object.hasOwn(presets,raw.preset)?raw.preset:defaults.preset;
 const result={...defaults,...presets[preset],preset,language:raw.language==='en'?'en':'ru'};
 for(const k of ['iris','accent','sclera','background']) if(typeof raw[k]==='string' && /^#[0-9a-f]{6}$/i.test(raw[k])) result[k]=raw[k];
 if(['auto','pointer'].includes(raw.mode)) result.mode=raw.mode;
 if(['slow','medium'].includes(raw.speed)) result.speed=raw.speed;
 if(typeof raw.density==='number' && Number.isFinite(raw.density)) result.density=clamp(Math.round(raw.density),70,160);
 for(const k of ['fieldDensity','fiberDensity','glow','cloudStretch','farCloud','impact','localGlow','cornerSharpness','cornerPoints','tension','eyeLength','leftCornerHeight','rightCornerHeight','dirt','mapSpeed','mapVisibility','mapSoftness','rainSpeed','rainDensity','rainVisibility','lashes','browIntensity','browBlur','browScatter']) if(typeof raw[k]==='number'&&Number.isFinite(raw[k])) result[k]=clamp(Math.round(raw[k]),0,100);
 for(const k of ['glitch','colorGlitch']) if(typeof raw[k]==='number'&&Number.isFinite(raw[k])) result[k]=clamp(Math.round(raw[k]),0,200);
 if(!(typeof raw.tension==='number'&&Number.isFinite(raw.tension))&&raw.mood==='tense') result.tension=100;
 if(typeof raw.blink==='boolean') result.blink=raw.blink;
 if(typeof raw.mapEnabled==='boolean') result.mapEnabled=raw.mapEnabled;
 if(typeof raw.rainEnabled==='boolean') result.rainEnabled=raw.rainEnabled;
 if(typeof raw.blackBackground==='boolean') result.blackBackground=raw.blackBackground;
 if(['left','right','up','down'].includes(raw.mapDirection)) result.mapDirection=raw.mapDirection;
 return result;
}
function gazeTarget(x,y,w,h){return {x:clamp((x/Math.max(1,w))*2-1,-1,1),y:clamp((y/Math.max(1,h))*2-1,-1,1)}}
function blinkAt(t){if(t<0||t>.24)return 0;return Math.sin(Math.PI*t/.24)**0.7}
function hash(x,y){const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)}
// Analytic streams: no frame buffers or accumulated state, bounded work per cell.
function rainGlyph(col,row,time,rows,density,phase=time*8.5){if(!density||hash(col,901)>=density/100)return null;const length=5+Math.floor(hash(col,902)*9),period=Math.max(1,rows)+2*length+8,rate=.65+hash(col,903)*.7,head=((Math.floor(phase*rate+hash(col,904)*period)%period)+period)%period-length;const age=head-row;if(age<0||age>=length)return null;const chars='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ:;+=*';return {char:chars[Math.floor(hash(col*73+row,Math.floor(time*2)+905)*chars.length)],light:age===0?1:.15+.65*(1-age/length)};}
function cloudCoordinates(x,y,stretch){return {x:x/(1+stretch/100*2),y}}
function farVisibility(x,y,amount){const r=Math.hypot(x,y),d=Math.max(0,r-1);return Math.exp(-d*d*(1-amount/100)*.65)}
function impactWave(age,amount){return age>=0&&age<1.6?amount/100*Math.exp(-age*2)*Math.sin(age*10):0}
function localHighlight(col,row,amount){return hash(Math.floor(col/2)+197,row+31)>.985?amount/100:0}
function glitchOffset(row,t,amount,colored=false){if(!amount)return 0;const epoch=Math.floor(t*8);if(hash(epoch,13)<(colored?.58:.78))return 0;const band=Math.floor(row/2);return hash(band,epoch+73)>(colored?.88:.95)?(hash(band+4,epoch)-.5)*amount/100:0}
function rainbowEnvelope(progress){return progress>0&&progress<1?4*progress*(1-progress):0}
function mapOffset(time,speed,direction){const d=time*speed*.0008;if(!d)return {x:0,y:0};return {x:direction==='left'?-d:direction==='right'?d:0,y:direction==='up'?-d:direction==='down'?d:0}}
function mapField(x,y,softness){const warpX=x+.33*Math.sin(y*1.3)+.18*Math.sin(y*3.1+x),warpY=y+.28*Math.sin(x*1.1)+.14*Math.sin(x*2.7-y);const a=Math.sin(warpX*2.3)+Math.sin(warpY*2.5)+.6*Math.sin(warpX*2.1+warpY*1.7);const edge=Math.abs(a-.25);return Math.max(0,1-edge/(.20+softness/100*.65))}
function dirtGlyph(col,row,amount){if(!amount)return null;const tx=Math.floor(col/12),ty=Math.floor(row/6),x=col-tx*12,y=row-ty*6;const seed=hash(tx+507,ty+911);if(seed>=amount/100*.24)return null;const size=hash(tx+4,ty+8)<.5?1+Math.floor(hash(tx+2,ty+7)*2):5+Math.floor(hash(tx+8,ty+4)*4);if(x>=4||y>=2||y*4+x>=size)return null;return ['.',':','+','x'][Math.floor(hash(tx*5+x,ty*5+y)*4)]}
function eyeScale(w,h,s){const width=.96+(s.eyeLength-50)*.004,extreme=Math.max(Math.abs(s.leftCornerHeight-50),Math.abs(s.rightCornerHeight-50))/50;let scale=Math.min(w*.49/Math.max(1,width+.3),h*(.88-.28*extreme));if(s.lashes){let top=0;for(let i=0;i<=200;i++){const x=width*(-1+2*i/200);top=Math.max(top,-upperEdge(x,{blink:0},s)+s.lashes*.0018)}scale=Math.min(scale,h*.45/(top+.075))}if(s.browIntensity){let top=0;for(let i=0;i<=200;i++){const x=width*(-.84+1.68*i/200),nx=x/width;top=Math.max(top,-upperEdge(x,{blink:0},s)+.14+.035*(1-nx*nx)+.025+s.browScatter*.001+.008+s.browBlur*.0005)}scale=Math.min(scale,h*.45/(top+.075))}return scale}
function upperEdge(x,pose,s){const width=.96+((s.eyeLength??50)-50)*.004,nx=x/width,arch=Math.max(0,1-nx*nx)**(.25+(s.cornerSharpness??50)*.005),t=(s.tension??0)/100,left=((s.leftCornerHeight??50)-50)*-.003,right=((s.rightCornerHeight??50)-50)*-.003;return -.025+.08*x+.025*Math.sin(x*4)+left*(1-nx)/2+right*(1+nx)/2-((.39+.045*x)*(1-t)+(.12-.035*nx)*t)*arch*(1-pose.blink)}
function browField(x,y,pose,s){const width=.96+(s.eyeLength-50)*.004,nx=x/width;if(Math.abs(nx)>.84||!s.browIntensity)return 0;const scatter=s.browScatter/100,center=upperEdge(x,pose,s)-.14-.035*(1-nx*nx),spread=.025+scatter*.10,blur=.008+s.browBlur*.0005,dist=Math.abs(y-center),edge=clamp((spread+blur-dist)/blur,0,1);return s.browIntensity/100*edge*Math.max(0,1-nx*nx)*(.85-.25*scatter)}
function sample(x,y,pose,s){
 // The almond is broad and asymmetrical; coordinates use the half-width as unit.
 const width=.96+((s.eyeLength??50)-50)*.004;
 const nx=x/width, arch=Math.max(0,1-nx*nx)**(.25+(s.cornerSharpness??50)*.005);
 const t=(s.tension??0)/100, aperture=1-pose.blink;
 const left=((s.leftCornerHeight??50)-50)*-.003, right=((s.rightCornerHeight??50)-50)*-.003;
 const center=-0.025+0.08*x+.025*Math.sin(x*4)+left*(1-nx)/2+right*(1+nx)/2;
 let upper=center-((.39+.045*x)*(1-t)+(.12-.035*nx)*t)*arch*aperture;
 let lower=center+((.33-.025*x)*(1-t)+(.30-.055*nx)*t)*arch*aperture;
 const baseInside=Math.abs(x)<width&&y>=upper&&y<=lower;
 // A triangular wedge overlaps each original corner; increasing its tip distance
 // only enlarges the union, never changes the original almond or iris.
 const extension=(s.cornerPoints??0)*.003, side=Math.sign(x)||1, root=side*width*.82, tip=width+extension;
 let wedge=false;
 if(extension>0&&Math.abs(x)>=Math.abs(root)&&Math.abs(x)<tip){const u=(Math.abs(x)-Math.abs(root))/(tip-Math.abs(root));const rootNx=root/width,rootArch=Math.max(0,1-rootNx*rootNx)**(.25+(s.cornerSharpness??50)*.005);const rootCenter=-.025+.08*root+.025*Math.sin(root*4)+left*(1-rootNx)/2+right*(1+rootNx)/2;const tipX=side*width,cornerCenter=-.025+.08*tipX+.025*Math.sin(tipX*4)+(side<0?left:right);const mid=rootCenter+(cornerCenter-rootCenter)*(Math.abs(x)-Math.abs(root))/(width-Math.abs(root));const top=mid-((.39+.045*root)*(1-t)+(.12-.035*rootNx)*t)*rootArch*aperture*(1-u),bottom=mid+((.33-.025*root)*(1-t)+(.30-.055*rootNx)*t)*rootArch*aperture*(1-u);wedge=y>=top&&y<=bottom;if(wedge&&!baseInside){upper=top;lower=bottom}}
 if(!baseInside&&!wedge) {
  const distance=y<upper?upper-y:y-lower;
  const upperLid=y<upper, thickness=.065;
  const length=(s.lashes??0)/100*.18, spacing=.085, rootX=Math.round(x/spacing)*spacing, dx=x-rootX;
  if(upperLid&&Math.abs(rootX)<width*.88&&length>0&&distance>.015&&distance<length&&Math.abs(dx-(distance*.22*Math.sign(rootX||1)))<.009) return {region:'lash',light:1-distance/(length*1.4)};
  if(Math.abs(x)<width-.02 && distance<thickness && distance>.008) return {region:'lid',upper:upperLid,light:clamp((1-distance/thickness)*arch,0,1)};
  return {region:'outside',light:0};
 }
 const ix=pose.x*.22+.035, iy=pose.y*.10-.015;
 const dx=x-ix,dy=y-iy; const r=Math.hypot(dx,dy); const angle=Math.atan2(dy,dx);
 if(r<.16){const glint=Math.exp(-((dx+.048)**2+(dy+.058)**2)/.0012);return {region:'pupil',light:glint};}
 if(r<.46+.012*Math.sin(angle*5)+.008*Math.sin(angle*11)){
  const fibers=.5+.5*Math.sin(angle*43+Math.sin(angle*17)*2.1+r*2);
  const fine=.5+.5*Math.sin(angle*91+r*4);
  const ring=Math.sin(r*46+angle*3);
  const rim=Math.exp(-(((r-.45)/.024)**2));
  const collar=Math.exp(-(((r-.185)/.032)**2));
  const illumination=.22*Math.sin(angle)+.12*Math.cos(angle+1.1);
  const glint=Math.exp(-((dx+.105)**2+(dy+.115)**2)/.0011);
  return {region:'iris',light:clamp(.24+fibers*.45+fine*.22+ring*.10+illumination-rim*.45-collar*.16+glint*.65,0,1),accent:fibers<.25,glint};
 }
 const edge=Math.min(y-upper,lower-y);
 const shadow=.40*Math.exp(-edge/.045)+t*.22*Math.exp(-(y-upper)/.10);
 return {region:'sclera',light:clamp(.94-.28*Math.abs(x)-.27*Math.abs(y)-shadow+.05*Math.sin(x*34+y*22),.12,1)};
}
function fieldPoint(x,y,wave,t){if(!wave)return {x,y};const r=Math.hypot(x,y)+.01;const d=clamp(wave,-1,1)*.075*Math.sin(r*8-t*5)*Math.exp(-r*.7);return {x:x+x/r*d,y:y+y/r*d};}
// Select sparse marks by tone and directional strokes by structure.
function chooseGlyph(tone,angle,noise){if(tone<.16)return '.';if(tone<.28)return Math.abs(Math.cos(angle))>.55?'-':'_';if(tone<.4)return noise>.5?':':'.';if(tone<.52)return noise>.55?'+':':';if(tone<.68)return noise>.55?'x':'+';if(tone<.82)return noise>.55?'X':'x';return noise>.7?'*':noise>.35?'#':'%';}
module.exports={presets,defaults,normalize,gazeTarget,blinkAt,sample,hash,clamp,fieldPoint,chooseGlyph,cloudCoordinates,farVisibility,impactWave,localHighlight,glitchOffset,rainbowEnvelope,mapOffset,mapField,dirtGlyph,eyeScale,browField,rainGlyph};