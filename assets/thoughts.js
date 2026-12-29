// Defer the official X embed until the reader reaches the sports section.
;(()=>{
 const section=document.querySelector('.thoughts'),feed=section.querySelector('.timeline')
 const screenName=new URL(section.querySelector('.profile').href).pathname.slice(1)
 const retryKey='x-retry:'+screenName
 const cooldown=2*60*60*1000
 function canTry(){
   try{return Date.now()>=Number(localStorage.getItem(retryKey)||0)}catch{return true}
 }
 function defer(){
   try{localStorage.setItem(retryKey,String(Date.now()+cooldown))}catch{}
 }
 function widgets(){
   return new Promise((resolve,reject)=>{
     const script=document.createElement('script')
     script.src='https://platform.twitter.com/widgets.js'
     script.async=true
     script.referrerPolicy='no-referrer'
     script.onload=()=>window.twttr?.widgets?resolve(window.twttr.widgets):reject()
     script.onerror=reject
     document.head.append(script)
   })
 }
 async function mount(){
   // The static preview needs no account credentials. A configured deployment
   // can discover the latest post IDs once for all readers.
   const source=feed.dataset.source
   const {ids}=source?await (await fetch(source)).json():{}
   if(ids&&!ids.length)return false
   const api=await widgets()
   if(!feed.isConnected||feed.hidden)return false
   const theme=document.documentElement.dataset.mode==='dark'?'dark':'light'
   if(!ids){
     const frame=await api.createTimeline({sourceType:'profile',screenName},feed,
       {theme,height:455,chrome:'nofooter',dnt:true})
     return Boolean(frame?.isConnected)
   }
   const frames=await Promise.allSettled(ids.map(id=>{
     const item=document.createElement('div')
     feed.append(item)
     return api.createTweet(id,item,{theme,conversation:'none',dnt:true})
   }))
   return frames.some(frame=>frame.value?.isConnected)
 }
 async function load(){
   if(!canTry())return
   defer()
   section.classList.add('loading')
   feed.hidden=false
   let timeout
   const expired=new Promise(resolve=>{timeout=setTimeout(()=>resolve(false),10000)})
   const success=await Promise.race([mount().catch(()=>false),expired])
   clearTimeout(timeout)
   if(!success){
     feed.hidden=true
     feed.replaceChildren()
   }else try{localStorage.removeItem(retryKey)}catch{}
   section.classList.remove('loading')
 }
 const watch=new IntersectionObserver(entries=>{
   if(entries.some(item=>item.isIntersecting)){
     watch.disconnect()
     load()
   }
 },{rootMargin:'160px'})
 watch.observe(section)
})()
