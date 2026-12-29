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

 // Keep the rectangles nearly square. A single background texture is shared
 // by all tiles; only transforms and opacity change during the animation.
 const aspect=innerWidth/innerHeight
 const [columns,rows]=aspect<.56?[5,10]:aspect<.7?[6,10]:aspect<.9?[7,9]:
   aspect<1.15?[8,8]:aspect<1.46?[9,7]:aspect<2?[10,6]:[12,5]
 wall.style.setProperty('--cols',columns)
 wall.style.setProperty('--rows',rows)
 wall.style.setProperty('--sheet','url("'+openingSheet.src+'")')
 const motion=[3,11,18,25,37,44],screens=[]
 let still=6
 for(let i=0;i<columns*rows;i++){
   const x=i%columns/(columns-1),y=Math.floor(i/columns)/(rows-1)
   // The crest drifts laterally as it travels down. Neighbors are only a
   // few frames apart; successive rows start while the last is still falling.
   const t=.74*y+.12*(1-Math.cos((x-.19*y)*Math.PI*2))+.08*x
   const tile=document.createElement('div')
   const film=motion.indexOf(i),index=film<0?still++:film
   tile.style.setProperty('--x',3.5-index%8)
   tile.style.setProperty('--y',3.5-Math.floor(index/8))
   tile.style.setProperty('--in',Math.round(945*t)+'ms')
   tile.style.setProperty('--out',Math.round(1480+480*t)+'ms')
   if(film>=0){
     const panel=document.createElement('canvas')
     panel.width=panel.height=192
     screens.push(panel.getContext('2d'))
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
