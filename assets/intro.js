// Two downloads for the entire opening. The contact sheet is already loading
// from the head, so clip playback never holds up the first wave.
;(()=>{
 const root=document.documentElement,wall=document.getElementById('tiles')
 if(!openingSheet||!root.classList.contains('opening')){wall.remove();return}
 const video=document.createElement('video'),events=new AbortController()
 const listen=(event,handler)=>window.addEventListener(event,handler,{signal:events.signal,passive:true})
 const finish=()=>{
   if(!wall.isConnected)return
   clearTimeout(deadline)
   events.abort()
   root.classList.remove('opening')
   wall.remove()
   video.pause()
   video.removeAttribute('src')
   video.load()
   openingSheet=null
 }
 const deadline=setTimeout(finish,720)
 for(const event of ['pagehide','wheel','touchmove','keydown'])listen(event,finish)
 wall.onclick=finish
 wall.addEventListener('animationend',e=>{if(e.target===wall)finish()})

 // Choose the closest composition, then place each crop from the shared
 // 16-by-9 contact sheet. All five compositions use the same pieces.
 const {sizes,layouts}=JSON.parse(wall.dataset.mosaic)
 const aspect=innerWidth/innerHeight
 const columns=aspect<.5?8:aspect<.75?9:aspect<1.33?12:aspect<2?16:18
 const rows=144/columns
 wall.style.setProperty('--cols',columns)
 wall.style.setProperty('--rows',rows)
 wall.style.setProperty('--sheet','url("'+openingSheet.src+'")')

 // A curved crest travels down and across the screen. Time each piece by
 // its center so the large images and the narrow covers ride the same wave.
 const pieces=sizes.map(([w,h],i)=>{
   const origin=layouts[columns][i]
   const x=origin%columns,y=Math.floor(origin/columns)
   const u=(x+w/2)/columns,v=(y+h/2)/rows
   const distance=v+.12*Math.cos((u-.21*v)*Math.PI*2)+.075*u
   return {i,x,y,w,h,u,v,distance}
 }).sort((a,b)=>a.distance-b.distance)
 const first=pieces[0].distance,travel=pieces[pieces.length-1].distance-first
 const screens=[]
 for(const {i,x,y,w,h,u,v,distance} of pieces){
   const t=(distance-first)/travel
   const tile=document.createElement('div')
   const source=layouts[16][i]
   tile.style.gridArea=(y+1)+' / '+(x+1)+' / span '+h+' / span '+w
   tile.style.setProperty('--x',8-(source%16+w/2))
   tile.style.setProperty('--y',4.5-(Math.floor(source/16)+h/2))
   tile.style.setProperty('--travel',-20-v*38+'vh')
   tile.style.setProperty('--drift',(u-.5)*5+'vw')
   // Start the first pieces just above the viewport, already in motion.
   tile.style.setProperty('--in',Math.round(1000*t-145)+'ms')
   tile.style.setProperty('--out',Math.round(1760+430*t)+'ms')
   if(i<6){
     const panel=document.createElement('canvas')
     panel.width=panel.height=192
     screens[i]=panel.getContext('2d')
     tile.append(panel)
   }
   wall.append(tile)
 }
 // The six film squares share one decoder. Keep the posters on browsers
 // that don't support frame callbacks or disallow muted video playback.
 function update(){
   if(!wall.isConnected||video.ended)return
   for(const [i,ctx] of screens.entries()){
     ctx.drawImage(video,i%3*192,Math.floor(i/3)*192,192,192,0,0,192,192)
   }
   video.requestVideoFrameCallback(update)
 }
 async function start(){
   try{await openingSheet.decode()}catch{return finish()}
   if(!wall.isConnected||!root.classList.contains('opening'))return finish()
   clearTimeout(deadline)
   wall.classList.add('rolling')
   if(video.requestVideoFrameCallback){
     video.muted=true
     video.playsInline=true
     video.disablePictureInPicture=true
     video.src=wall.dataset.reels
     video.requestVideoFrameCallback(update)
     video.play().catch(()=>{})
   }
 }
 start()
})()
