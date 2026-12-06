const test=require('node:test');
const assert=require('node:assert/strict');
const {normalize,sample}=require('../src/eye');
test('legacy moods migrate to numeric tension and explicit values win',()=>{
 assert.equal(normalize({mood:'calm'}).tension,0);
 assert.equal(normalize({mood:'tense'}).tension,100);
 assert.equal(normalize({mood:'tense',tension:25}).tension,25);
 assert.equal(normalize({tension:300}).tension,100);
 assert.equal(normalize({eyeLength:-1}).eyeLength,0);
});
test('tension and independent geometry alter rendered aperture continuously',()=>{
 const pose={x:0,y:0,blink:0};
 const mask=s=>{let out='';for(let y=-.5;y<=.5;y+=.01)for(let x=-1.3;x<=1.3;x+=.02)out+=['iris','sclera','pupil'].includes(sample(x,y,pose,normalize(s)).region)?'1':'0';return out};
 const base=mask({});for(const s of [{tension:100},{eyeLength:100},{leftCornerHeight:100},{rightCornerHeight:100}])assert.notEqual(mask(s),base);
 assert.notEqual(mask({leftCornerHeight:100}),mask({rightCornerHeight:100}));
});
test('extreme geometry closes smoothly with blink and preserves an opening',()=>{
 const isOpen=r=>['iris','sclera','pupil'].includes(r);
 for(const length of [0,100])for(const left of [0,100])for(const right of [0,100])for(const tension of [0,50,100]){
  const s=normalize({eyeLength:length,leftCornerHeight:left,rightCornerHeight:right,tension});let previous=Infinity;
  for(const blink of [0,.5,.9,1]){let count=0;for(let x=-1.1;x<1.1;x+=.04)for(let y=-.6;y<.6;y+=.02)if(isOpen(sample(x,y,{x:1,y:-1,blink},s).region))count++;assert.ok(count<=previous);if(blink===0)assert.ok(count>0);if(blink===1)assert.equal(count,0);previous=count}
 }
});
