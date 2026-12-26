/* Camera-space sound field. Sources are identities, independent of audio implementation. El oído queda del todo
 * en una versión al acercarse 1,8 veces (antes 2,8): es lo que se acerca la vista al encuadrar su bahía entera. */
export function spatialWeights(sources, camera, overview) {
  const clamp=v=>Math.max(0,Math.min(1,v));
  const focus=clamp(Math.max(Math.log(Math.max(1,camera.zoom/overview.zoom))/Math.log(1.8),Math.hypot(...camera.target.map((v,k)=>v-overview.target[k]))/10));
  const forward=[Math.sin(camera.yaw)*Math.cos(camera.elevation),-Math.cos(camera.yaw)*Math.cos(camera.elevation),Math.sin(camera.elevation)];
  const scores=sources.map(s=>{
    const d=s.p.map((v,k)=>v-camera.target[k]),depth=d.reduce((s,v,k)=>s+v*forward[k],0);
    const radius=Math.hypot(...d),distance=radius*radius-depth*depth*.65;
    const facing=1-.96*Math.min(1,radius/4)*(1-depth/(radius||1))/2;
    return Math.exp(-distance/(32/(1+focus*5)))*facing;
  });
  const sum=scores.reduce((a,b)=>a+b,0)||1;
  return sources.map((s,i)=>({id:s.id,weight:(1-focus)/sources.length+focus*scores[i]/sum}));
}
