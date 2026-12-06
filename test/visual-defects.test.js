const test=require('node:test');
const assert=require('node:assert/strict');
const {dirtGlyph,normalize,browField,sample,fieldPoint}=require('../src/eye');
const {clearOfEye}=require('../src/view');
test('dirt selections never disappear as amount increases',()=>{for(let y=-60;y<60;y++)for(let x=-100;x<100;x++)for(let n=1;n<100;n++)if(dirtGlyph(x,y,n))assert.ok(dirtGlyph(x,y,n+1),`${x},${y} at ${n}`)});
test('glyph guard accounts for width and displaced eye coordinates',()=>{const s=normalize({});const pose={x:0,y:0,blink:0};assert.equal(clearOfEye(0,0,.03,.03,pose,s,0,0),false);assert.equal(clearOfEye(0,-.46,.03,.12,pose,s,0,0),false);assert.equal(clearOfEye(0,-1,.03,.03,pose,s,0,0),true);});
test('nonzero brow intensity does not alter framing',()=>{const {eyeScale}=require('../src/eye');assert.equal(eyeScale(780,437,normalize({browIntensity:100})),eyeScale(780,437,normalize({browIntensity:1})));});
test('brow intensity scales light without changing geometry and follows corners',()=>{const pose={x:0,y:0,blink:0};const low=normalize({browIntensity:30}),high=normalize({browIntensity:90});let found=false;for(let y=-.9;y<-.2;y+=.005){const a=browField(.3,y,pose,low),b=browField(.3,y,pose,high);if(a>0){assert.ok(Math.abs(b/a-3)<1e-8);found=true}}assert.ok(found);assert.notEqual(browField(.3,-.55,pose,high),browField(.3,-.55,pose,normalize({...high,rightCornerHeight:100})));});
