// Each rectangle uses even coordinates; odd probe positions never touch boundaries.
export const plates={
  nested:[[0,0,12,12],[4,4,8,8]],
  overlap:[[0,0,8,12],[4,2,12,10]],
  triple:[[0,2,8,10],[4,0,12,8],[2,4,10,12]],
  separated:[[0,0,4,4],[8,8,12,12]]
};
export function rings(plate,reverse=false){
  if(!Object.hasOwn(plates,plate)) throw new RangeError("Unknown plate");
  return plates[plate].map(([l,t,r,b],i)=>{
    const q=[[l,t],[r,t],[r,b],[l,b]];
    return reverse&&i%2===1?q.reverse():q;
  });
}
export function inspect(plate,reverse,x,y){
  if(![x,y].every(v=>Number.isInteger(v)&&v>=-1&&v<=13&&v%2!==0))
    throw new RangeError("Odd probe coordinates only");
  let winding=0,crossings=0;
  const paths=rings(plate,reverse);
  for(const ring of paths){
    for(let i=0;i<ring.length;i++){
      const [ax,ay]=ring[i],[bx,by]=ring[(i+1)%ring.length];
      if((ay>y)===(by>y))continue;
      const ix=ax+(y-ay)*(bx-ax)/(by-ay);
      if(ix<=x)continue;
      crossings++;
      winding+=by>ay?1:-1;
    }
  }
  return {winding,crossings,nonzero:winding!==0,evenodd:crossings%2===1,
    d:paths.map(r=>"M "+r.map(p=>p.join(" ")).join(" L ")+" Z").join(" ")};
}
export const defaults={plate:"nested",reverse:false,x:5,y:5};
