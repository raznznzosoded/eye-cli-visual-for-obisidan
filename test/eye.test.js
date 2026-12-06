const test = require('node:test');
const assert = require('node:assert/strict');
const {defaults, normalize, sample, gazeTarget, blinkAt} = require('../src/eye');
test('settings are validated and invalid stored data falls back safely', () => {
 const s=normalize({preset:'bogus', speed:'fast', iris:'#oops', density:999});
 assert.equal(s.preset, defaults.preset); assert.equal(s.speed, defaults.speed); assert.equal(s.iris, defaults.iris); assert.equal(s.density, 160);
});
test('eye geometry has dark pupil, colored iris, sclera and dark exterior', () => {
 const s=normalize({}); const pose={x:0,y:0,blink:0};
 assert.equal(sample(0,0,pose,s).region,'pupil');
 assert.equal(sample(.24,0,pose,s).region,'iris');
 assert.equal(sample(.75,0,pose,s).region,'sclera');
 assert.equal(sample(0,.8,pose,s).region,'outside');
});
test('closed eyelids hide the iris',()=>assert.notEqual(sample(.2,0,{x:0,y:0,blink:1},normalize({})).region,'iris'));
test('pointer gaze clamps to window bounds',()=>assert.deepEqual(gazeTarget(200,-10,100,100),{x:1,y:-1}));
test('blink has a smooth closed peak and open interval',()=>{assert.equal(blinkAt(0),0);assert.ok(blinkAt(.12)>.9);assert.equal(blinkAt(.4),0)});
