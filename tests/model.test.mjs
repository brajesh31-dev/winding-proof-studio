import assert from "node:assert/strict";
import test from "node:test";
import {inspect,rings,plates,defaults} from "../site/model.mjs";
test("All bounded probes, both orientations, independent rectangle oracle",()=>{
  let checks=0;
  for(const [name,boxes] of Object.entries(plates)){
    for(const reverse of [false,true]){
      for(let y=-1;y<=13;y+=2){
        for(let x=-1;x<=13;x+=2){
          let signed=0,inside=0,right=0;
          boxes.forEach(([l,t,r,b],i)=>{
            if(t<y&&y<b){
              right+=Number(l>x)+Number(r>x);
              if(l<x&&x<r){
                signed+=reverse&&i%2?-1:1;
                inside++;
              }
            }
          });
          const result=inspect(name,reverse,x,y);
          assert.equal(result.winding,signed);
          assert.equal(result.crossings,right);
          assert.equal(result.nonzero,signed!==0);
          assert.equal(result.evenodd,inside%2===1);
          checks++;
        }
      }
    }
  }
  assert.equal(checks,512);
});
test("Default, reverse, true SVG paths and invalid points",()=>{
  const a=inspect("nested",false,5,5);
  assert.deepEqual([a.winding,a.crossings,a.nonzero,a.evenodd],[2,2,true,false]);
  const b=inspect("nested",true,5,5);
  assert.deepEqual([b.winding,b.crossings,b.nonzero,b.evenodd],[0,2,false,false]);
  assert.equal(rings("nested",true)[1][0].join(","),"4,8");
  assert.equal(a.d,"M 0 0 L 12 0 L 12 12 L 0 12 Z M 4 4 L 8 4 L 8 8 L 4 8 Z");
  assert.deepEqual(defaults,{plate:"nested",reverse:false,x:5,y:5});
  assert.throws(()=>inspect("nested",false,4,5),RangeError);
  assert.throws(()=>inspect("unknown",false,5,5),RangeError);
});
