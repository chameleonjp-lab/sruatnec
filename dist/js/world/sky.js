import * as T from '../../vendor/three/three.module.min.js'
import {grain} from './surface.js'
import {SECTION} from './circuit.js'
// The upper half of the picture on WebGL: a deck of clouds that drifts, stars in
// the ninth section, and shafts of light between trees, rocks and columns.
const {max,min,floor,sin,PI}=Math
const calm=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches?.3:1
// How much of the sky is covered in each section.
const cover=[.49,.42,.32,.45,.50,.52,.44,.55,.47,.50]
export function clouds(scene){
 const uniforms={grainMap:{value:grain()},clock:{value:0},cover:{value:.5},stars:{value:0},lit:{value:new T.Color()},dim:{value:new T.Color()},haze:{value:new T.Color()},dark:{value:0}}
 const m=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,fog:false,
  // Drawn after the solid things, so only the open sky is worked out.
  blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,
  vertexShader:'varying vec2 vAt;void main(){vAt=position.xy;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D grainMap;uniform float clock,cover,stars,dark;uniform vec3 lit,dim,haze;varying vec2 vAt;
void main(){
 float e=vAt.y*.01;if(e<.0)discard;
 // A flat deck seen from below: far clouds lie close to the horizon.
 vec2 p=vec2(vAt.x*.01,.55)/(e+.13)*.115+vec2(.0045,.0016)*clock;
 float r=texture2D(grainMap,p).r;vec2 n=texture2D(grainMap,p*2.7+.37).rg;
 float d=r*.60+n.x*.27+n.y*.13,s=d+(texture2D(grainMap,p+vec2(-.018,.026)).r-r)*.9;
 float a=smoothstep(1.-cover-.045,1.-cover+.13,d),thick=smoothstep(.0,.16,d-(1.-cover));
 vec3 c=mix(lit,dim,clamp(.15+.75*thick+(s-d)*3.2,0.,1.));
 float low=smoothstep(.02,.17,e);c=mix(haze,c,.25+.75*low);a*=smoothstep(.015,.10,e)*(.90-.5*dark);
 if(stars>0.){
 vec2 g=vAt*.42,i=floor(g),f=fract(g)-.5;float h=fract(sin(dot(i,vec2(12.9,78.2)))*43758.5),k=fract(h*57.3);
 float star=(1.-smoothstep(.0,.17,length(f-vec2(h-.5,k-.5)*.7)))*step(.80,h)*(.55+.45*sin(clock*(1.5+3.*k)+h*40.))*stars*smoothstep(.09,.24,e);
 star*=1.-a;c=mix(c,vec3(1.,.96,.86),star/max(star+a,.001));a+=star;
 }
 gl_FragColor=vec4(c,a);
 #include <colorspace_fragment>
}`})
 const mesh=new T.Mesh(new T.PlaneGeometry(330,90),m);mesh.geometry.translate(0,44,0);mesh.frustumCulled=false;mesh.renderOrder=-20;mesh.visible=false;scene.add(mesh)
 // The scenes after the race look back along the course. The deck turns with them.
 const look=new T.Vector3()
 mesh.onBeforeRender=(r,s,cam)=>{if(cam.getWorldDirection(look).z>0)mesh.matrixWorld.makeRotationY(PI).setPosition(mesh.position.x,0,mesh.position.z+208);else mesh.matrixWorld.makeTranslation(mesh.position.x,0,mesh.position.z)}
 const speed=calm(),white=new T.Color(0xfffaf0)
 mesh.show=(visible,x,distance,now,dt)=>{
  mesh.visible=visible;if(!visible)return
  uniforms.clock.value=(uniforms.clock.value+dt*speed)%7200
  const z=min(9,floor(now.zone)),u=min(1,(now.zone-z)*SECTION/36)
  uniforms.cover.value=cover[max(0,z-1)]*(1-u)+cover[z]*u;uniforms.stars.value=max(now.stars,now.night);uniforms.dark.value=now.night
  uniforms.haze.value.copy(now.haze);uniforms.lit.value.copy(now.haze).lerp(white,.62*(1-.8*now.night));uniforms.dim.value.copy(now.haze).lerp(now.top,.52)
  mesh.position.set(x*.95-distance*.004,0,-distance-104)
 }
 return mesh
}
// Slanting sheets of light. Section, how strong, colour.
const shafts=[[2,.17,0xfff0b0],[4,.07,0xfff2cf],[6,.10,0xffd9a0],[8,.09,0xc7c4ff]]
export function beams(parent,air){
 const N=14,g=new T.PlaneGeometry(1,1);g.translate(0,.5,0)
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
  // Light only: the page behind the canvas must keep its own transparency.
  blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,uniforms:{clock:air.clock,wind:air.wind},
  vertexShader:'varying vec2 vUv;varying vec3 vTint;varying float vSeed;void main(){vUv=uv;vTint=instanceColor;vec4 p=instanceMatrix*vec4(position,1.);vSeed=instanceMatrix[3].z;vec4 v=viewMatrix*p;vTint*=smoothstep(4.,11.,-v.z)*(1.-smoothstep(20.,40.,-v.z));gl_Position=projectionMatrix*v;}',
  fragmentShader:'uniform float clock,wind;varying vec2 vUv;varying vec3 vTint;varying float vSeed;void main(){float e=smoothstep(0.,.35,vUv.x)*(1.-smoothstep(.65,1.,vUv.x));float s=.72+.28*sin(vUv.x*19.+vSeed)*sin(vUv.x*7.-clock*.35+vSeed*2.);gl_FragColor=vec4(vTint*e*s*smoothstep(0.,.22,vUv.y)*(1.-smoothstep(.45,1.,vUv.y))*(.82+.18*sin(clock*.6+vSeed)*wind),1.);}'})
 const mesh=new T.InstancedMesh(g,m,N),pen=new T.Object3D(),c=new T.Color()
 mesh.setColorAt(0,c);mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.renderOrder=4;mesh.count=0;mesh.visible=false;parent.add(mesh)
 let last=-1
 return (distance,ahead)=>{
  const block=ahead?floor(distance/6):-2;if(block===last)return;last=block;let n=0
  if(ahead)for(let i=block;i<block+7&&n<N;i++){
   const d=i*6+3,zone=floor(d/SECTION),s=shafts.find(s=>s[0]===zone);if(!s)continue
   for(let j=0;j<2&&n<N;j++){
    const q=sin(i*12.9+j*4.1)*.5+.5
    pen.position.set(j?1.5+q*2:-3.4+q*2.2,-.1,-d-j*2.4);pen.rotation.set(0,0,.42);pen.scale.set(.8+1.3*q,9.4,1);pen.updateMatrix()
    mesh.setMatrixAt(n,pen.matrix);mesh.setColorAt(n++,c.setHex(s[2]).multiplyScalar(s[1]*(.55+.6*q)))
   }
  }
  mesh.count=n;mesh.visible=n>0;mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
 }
}
