// One step sequence is used by the path in the scene and by the feet in the GLB.
export const stride=.96, gaitSeconds=1.12, approachCycles=3.48, walkSeconds=approachCycles*gaitSeconds
export function travel(phase){
 const slow=2, length=.82
 if(phase<=slow)return phase*stride
 const k=Math.min(1,(phase-slow)/length)
 return stride*(slow+length*(k-k*k*k+.5*k**4))
}
export const endTravel=travel(approachCycles)
