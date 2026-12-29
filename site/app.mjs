import {inspect,defaults,plates} from "./model.mjs";
const $=id=>document.getElementById(id);
let applied={...defaults},history=[];
const preset=new URL(location.href).searchParams.get("study");
if(Object.hasOwn(plates,preset)) applied.plate=preset;
function read(){
  return {plate:$("plate").value,reverse:$("reverse").checked,
    x:Number($("x").value),y:Number($("y").value)};
}
function draft(){
  const s=read();
  $("xy").textContent=s.x+" / "+s.y;
  $("draft-status").textContent=JSON.stringify(s)===JSON.stringify(applied)?
    "Applied settings":"Draft not yet applied";
}
function sync(){
  for(const k of ["plate","x","y"])$(k).value=applied[k];
  $("reverse").checked=applied.reverse;
  draft();
}
function render(){
  const o=inspect(applied.plate,applied.reverse,applied.x,applied.y);
  $("applied").textContent=applied.plate+" / "+(applied.reverse?"reversed":"same");
  for(const k of ["winding","crossings"])$(k).textContent=o[k];
  for(const k of ["nonzero","evenodd"]){
    $(k+"-path").setAttribute("d",o.d);
    $(k+"-dot").setAttribute("cx",applied.x);
    $(k+"-dot").setAttribute("cy",applied.y);
    $(k+"-status").textContent=o[k]?"Inside":"Outside";
  }
  $("undo").disabled=history.length===0;
  sync();
}
for(const k of ["plate","reverse","x","y"])$(k).addEventListener("input",draft);
$("apply").addEventListener("click",()=>{
  const next=read();
  if(JSON.stringify(next)!==JSON.stringify(applied)){
    history.push({...applied});
    applied=next;
  }
  render();
});
$("undo").addEventListener("click",()=>{
  if(history.length)applied=history.pop();
  render();
});
$("reset").addEventListener("click",()=>{
  applied={...defaults};
  history=[];
  render();
});
render();
