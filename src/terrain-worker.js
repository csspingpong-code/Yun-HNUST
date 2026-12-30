import {terrainBatches} from './terrain.js';

self.onmessage=()=>{
 const terrain=terrainBatches(),buffers=[];
 for(const area of terrain.low)buffers.push(area.levels.buffer);
 for(const b of [...terrain.closed,...terrain.pending.values()]){
   buffers.push(b.p.buffer,b.n.buffer,b.uvm.buffer,b.dye.buffer,b.i.buffer);
 }
 self.postMessage(terrain,buffers);
};
