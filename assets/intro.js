// A single contact sheet on arrival. Each letter occupies one rectangle.
// Fetch only the visible selection and use real, silent excerpts for motion.
;(()=>{
 const root=document.documentElement,wall=document.getElementById('tiles')
 if(!root.classList.contains('opening')){wall.remove();return}
 const media={
   a:'carl', b:'nov-21', c:49, d:68, e:40,
   f:'big-game', g:1, h:67, i:'sep-03', j:29, k:64,
   l:66, m:'france', n:52, o:'stacks', p:22, q:15, r:51
 }
 const ratio=innerWidth/innerHeight
 const map=ratio<.68?['aab','fob','fhh','dhh','imm','inn','eek']:
   ratio<1.24?['aabccd','fgbhhi','fllhhi','koppmm','nnjqrr']:
   ['aabccdee','fgbhhijk','fllhhimm','nnoppqrr']
 const names=[...new Set(map.join(''))]
 const lead=new Set(map[0]).size
 const clips=[]
 const events=new AbortController()
 const listen=(event,handler)=>window.addEventListener(event,handler,{signal:events.signal,passive:true})
 const started=performance.now()
 const finish=()=>{
   events.abort()
   root.classList.remove('opening')
   wall.remove()
   for(const clip of clips){
     clip.pause()
     clip.removeAttribute('src')
     clip.load()
   }
 }
 for(const event of ['pagehide','wheel','touchmove','keydown'])listen(event,finish)
 wall.onclick=finish
 const rows=map.length,columns=map[0].length
 wall.style.gridTemplateAreas=map.map(row=>'"'+[...row].join(' ')+'"').join(' ')
 // Let the two newspaper front pages keep their mastheads at narrow widths.
 const paper='min('+98/rows+'vh, '+(100/columns+4)+'vw)'
 wall.style.gridTemplateColumns=columns===8?'1fr 1fr '+paper+' 1fr 1fr '+paper+' 1fr 1fr':
   columns===6?'1fr 1fr '+paper+' 1fr 1fr '+paper:'repeat(3,1fr)'
 wall.style.gridTemplateRows='repeat('+rows+',1fr)'

 // The set preserves first appearances in reading order, even for spans.
 // Distinct landings, with a little extra space at each new row.
 const ready=names.map((key,i)=>{
   const row=map.findIndex(line=>line.includes(key))
   const order=i/(names.length-1),level=row/(rows-1)
   const tile=document.createElement('div'),img=new Image()
   const file='media/tiles/'+media[key]
   tile.style.gridArea=key
   tile.style.setProperty('--in',Math.round(order*1360+level*120)+'ms')
   tile.style.setProperty('--tilt',i%2?'1.6deg':'-1.4deg')
   tile.style.setProperty('--out',Math.round(2040+level*360+order*120)+'ms')
   img.alt=''
   if(i<lead)img.fetchPriority='high'
   if(['b','h','i','o'].includes(key))img.style.objectPosition='50% 0'
   img.src=file+'.webp'
   tile.append(img)
   if(['a','f','m'].includes(key)){
     const clip=document.createElement('video')
     clip.muted=true
     clip.playsInline=true
     clip.disablePictureInPicture=true
     clip.preload='none'
     clip.src=file+'.mp4'
     clip.playbackRate=.75
     clip.onplaying=()=>clip.classList.add('playing')
     tile.append(clip)
     clips.push(clip)
   }
   wall.append(tile)
   return img.decode().catch(()=>{})
 })
 // Begin once the first row is ready. Later rows can load during the stagger.
 // If any image misses its landing, give the visitor the site immediately.
 const deadline=new Promise(resolve=>setTimeout(resolve,550))
 Promise.race([Promise.all(ready.slice(0,lead)),deadline]).then(()=>{
   if(!wall.isConnected)return
   const stills=[...wall.querySelectorAll('img')].slice(0,lead)
   if(!root.classList.contains('opening')||performance.now()-started>600||stills.some(img=>!img.naturalWidth)){
     finish()
     return
   }
   wall.addEventListener('animationstart',event=>{
     if(event.animationName==='tile-in'&&!event.target.firstElementChild.naturalWidth)finish()
   })
   wall.classList.add('rolling')
   for(const clip of clips)clip.play().catch(()=>{})
   wall.addEventListener('animationend',event=>{
     if(event.target===wall)finish()
   })
 })
})()
