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
 const columns=openingCols
 const rows=144/columns
 wall.style.setProperty('--cols',columns)
 wall.style.setProperty('--rows',rows)

 // A curved crest travels down and across the screen. Time each piece by
 // its center so the large images and the narrow covers ride the same wave.
 const pieces=sizes.map(([w,h],i)=>{
   const origin=layouts[columns][i]
   const x=origin%columns,y=Math.floor(origin/columns)
   const u=(x+w/2)/columns,v=(y+h/2)/rows
   const distance=v+.085*Math.cos((u-.18*v)*Math.PI*2)+.05*u
   return {i,x,y,w,h,distance}
 }).sort((a,b)=>a.distance-b.distance)
 const first=pieces[0].distance,travel=pieces[pieces.length-1].distance-first
 const screens=[]
 for(const {i,x,y,w,h,distance} of pieces){
   const t=(distance-first)/travel
   const tile=document.createElement('div')
   const source=layouts[16][i]
   tile.style.gridArea=(y+1)+' / '+(x+1)+' / span '+h+' / span '+w
   tile.style.setProperty('--x',8-(source%16+w/2))
   tile.style.setProperty('--y',4.5-(Math.floor(source/16)+h/2))
   tile.style.setProperty('--in',Math.round(1230*t-125)+'ms')
   tile.style.setProperty('--out',Math.round(2020+410*t)+'ms')
   if(i<6){
     const panel=document.createElement('canvas')
     screens[i]=panel.getContext('2d')
     tile.append(panel)
   }
   // Each piece comes down behind the row above. Never swap depth mid-flight.
   wall.prepend(tile)
 }
 // The six film squares share one decoder. Keep the posters on browsers
 // that don't support frame callbacks or disallow muted video playback.
 function update(){
   if(!wall.isConnected||video.ended)return
   const size=video.videoWidth/3
   for(const [i,ctx] of screens.entries()){
     if(ctx.canvas.width!==size)ctx.canvas.width=ctx.canvas.height=size
     ctx.drawImage(video,i%3*size,Math.floor(i/3)*size,size,size,0,0,size,size)
   }
   video.requestVideoFrameCallback(update)
 }
 async function start(){
   try{await openingSheet.decode()}catch{return finish()}
   if(!wall.isConnected||!root.classList.contains('opening'))return finish()
   clearTimeout(deadline)
   wall.style.setProperty('--sheet','url("'+openingSheet.currentSrc+'")')
   wall.classList.add('rolling')
   if(video.requestVideoFrameCallback){
     video.muted=true
     video.playsInline=true
     video.disablePictureInPicture=true
     video.src=openingHD?wall.dataset.reelsHd:wall.dataset.reels
     video.requestVideoFrameCallback(update)
     video.play().catch(()=>{})
   }
 }
 start()
})()
