const test=require('node:test');
const assert=require('node:assert/strict');
const {eyeScale,normalize,sample}=require('../src/eye');

test('eyelashes fit the viewport independently of eyebrow visibility',()=>{
 for(const [w,h] of [[1800,220],[780,437],[220,500]])
 for(const browIntensity of [0,1,100])
 for(const geometry of [{},{leftCornerHeight:0,rightCornerHeight:100},{eyeLength:100,cornerSharpness:0}])
 for(const blink of [0,.5,1]){
  const s=normalize({...geometry,lashes:100,browIntensity,browScatter:0,browBlur:0});
  const scale=eyeScale(w,h,s),pose={x:0,y:0,blink};let count=0;
  for(let x=-1.2;x<=1.2;x+=.005)for(let y=-.9;y<=.3;y+=.005){
   if(sample(x,y,pose,s).region!=='lash')continue;
   count++;
   assert.ok(Math.abs(y*scale)<h/2-3,`${w}x${h}, brow ${browIntensity}, blink ${blink}: lash at ${x},${y}`);
  }
  assert.ok(count>0,'test must sample lashes');
 }
});
