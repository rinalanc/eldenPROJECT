// Start beside the first loading screen. Keep the fallback import-free
// here so the game and its materials can still load independently.
export function startSurvey() {
  const nav=globalThis.navigator
  if(typeof Worker==='undefined' || nav?.deviceMemory<=4 || nav?.hardwareConcurrency<=4 ||
     nav?.userAgentData?.mobile || globalThis.matchMedia?.('(pointer: coarse)')?.matches)
    return Promise.resolve(null)

  return new Promise(resolve=>{
    let worker,timer
    const finish=data=>{
      clearTimeout(timer)
      worker?.terminate()
      resolve(data)
    }
    try {
      worker=new Worker(new URL('./survey-worker.js',import.meta.url),{type:'module',name:'Eldermere terrain'})
      worker.onmessage=event=>finish(event.data)
      worker.onmessageerror=()=>finish(null)
      worker.onerror=event=>{
        event.preventDefault()
        finish(null)
      }
      // Some embedded hosts silently refuse worker scripts. A local
      // survey must still be able to complete the journey in that case.
      timer=setTimeout(()=>finish(null),5000)
    } catch {
      finish(null)
    }
  })
}
