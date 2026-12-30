// Each job is embedded in the HTML file. When the browser blocks Blob
// workers the caller can run the same operation on the main thread.
export async function runJob(source,data){
 if(!source||typeof Worker!=='function')return null;
 let url,worker;
 try{
   url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
   worker=new Worker(url);
   return await new Promise(resolve=>{
     worker.onmessage=e=>resolve(e.data);
     worker.onerror=e=>{e.preventDefault();resolve(null)};
     worker.onmessageerror=()=>resolve(null);
     worker.postMessage(data);
   });
 }catch{return null}
 finally{
   worker?.terminate();
   if(url)URL.revokeObjectURL(url);
 }
}
