const test=require('node:test');
const assert=require('node:assert/strict');
const {normalize}=require('../src/eye');

test('language defaults to Russian and accepts only supported languages',()=>{
 assert.equal(normalize({}).language,'ru');
 assert.equal(normalize({language:'en'}).language,'en');
 assert.equal(normalize({language:'xx'}).language,'ru');
});
