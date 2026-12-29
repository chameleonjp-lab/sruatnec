import {execFileSync} from 'node:child_process'
const tests=['files','starts-check','start-check','launch-check','upload-check','scenery-check','clock-check','reload-check','fieldcheck','slow-check','pace-check','verify','ending-flow','endurance','combat','stage','sound-check','reactions-check','lament-check','world-check','surface-check','ease-check','tale-check','mini-check','touch-check','swipe-check','hold-check','desk-check','carrot-check','circuit-check','clip-check','far-check','backstage-check','words-check','menu-check','show-check']
for(const test of tests){
 console.log('\nRunning '+test)
 execFileSync(process.execPath,['tests/'+test+'.mjs'],{stdio:'inherit'})
}
