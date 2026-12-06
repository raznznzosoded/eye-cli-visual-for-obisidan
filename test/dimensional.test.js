const test=require('node:test');
const assert=require('node:assert/strict');
const {sample,normalize}=require('../src/eye');
const s=normalize({}), pose={x:0,y:0,blink:0};
test('iris has dimensional angular lighting and a dark outer rim',()=>{
 const bottom=sample(0,.27,pose,s), top=sample(0,-.27,pose,s), rim=sample(.385,0,pose,s);
 assert.equal(bottom.region,'iris'); assert.ok(bottom.light>top.light+.1); assert.ok(rim.light<bottom.light);
});
test('eyelid contours remain present outside the aperture and follow a blink',()=>{
 const open=sample(0,-.43,pose,s); const blink=sample(0,-.43,{...pose,blink:.7},s);
 assert.equal(open.region,'lid'); assert.notEqual(blink.region,'lid');
});
