import * as T from '../../vendor/three/three.module.min.js'
// Hand-worked surfaces for the course on WebGL. One small tiling noise image
// is made here, so no file is added. The CPU renderer ignores this material.
export function grain(size=64){
 const lattice=n=>{const a=[];let s=n*7919+11;for(let i=0;i<n*n;i++){s=(Math.imul(s,1664525)+1013904223)>>>0;a.push(s/4294967296)}return (x,y)=>{
  const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,f=u*u*(3-2*u),g=v*v*(3-2*v),at=(p,q)=>a[(p%n+n)%n+((q%n+n)%n)*n]
  return (at(i,j)*(1-f)+at(i+1,j)*f)*(1-g)+(at(i,j+1)*(1-f)+at(i+1,j+1)*f)*g}}
 const layers=[4,8,16,32].map(n=>[n,lattice(n)]),data=new Uint8Array(size*size*4)
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const at=([n,f])=>f(x/size*n,y/size*n),[a,b,c,d]=layers.map(at),k=4*(y*size+x)
  data[k]=255*(.5*a+.3*b+.2*c);data[k+1]=255*(.45*b+.3*c+.25*d);data[k+2]=255*d;data[k+3]=255
 }
 const t=new T.DataTexture(data,size,size);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true
 return t
}
export function worked(soft){
 const m=new T.MeshLambertMaterial()
 if(soft)return m
 const image={value:grain()}
 m.customProgramCacheKey=()=>'course-worked'
 m.onBeforeCompile=s=>{
  s.uniforms.grainMap=image
  s.vertexShader='varying vec3 vSpot;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vec4 spot=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n spot=instanceMatrix*spot;\n#endif\n vSpot=(modelMatrix*spot).xyz;')
  s.fragmentShader='varying vec3 vSpot;uniform sampler2D grainMap;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 {
  float up=dot(normalize(vNormal),(viewMatrix*vec4(0.,1.,0.,0.)).xyz),side=step(up,.5);
  float onTrack=step(vSpot.y,.03)*step(abs(vSpot.x),4.02);
  vec2 wall=vec2(vSpot.x*.8+vSpot.z,vSpot.y);
  // Broad patches, then a fine tooth. Tracks are combed along the running line.
  float broad=texture2D(grainMap,mix(vSpot.xz*.075,wall*vec2(.11,.17),side)).r;
  float fine=texture2D(grainMap,mix(mix(vSpot.xz*.43,vSpot.xz*vec2(.62,.07),onTrack),wall*vec2(.52,.78),side)).g;
  float tone=1.+(broad-.5)*.34+(fine-.5)*.36;
  tone*=mix(1.,mix(.70,1.,smoothstep(0.,1.1,vSpot.y)),side);
  tone*=1.-.17*onTrack*smoothstep(2.3,3.9,abs(vSpot.x));
  diffuseColor.rgb*=tone*mix(vec3(.86,.91,1.06),vec3(1.04,1.01,.95),smoothstep(-.5,.8,up));
 }`)
 }
 return m
}
