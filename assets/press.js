// A shuffled stack of real issues. Only the cover in hand is requested.
;(()=>{
 const door=document.querySelector('.press-door')
 const viewer=document.getElementById('viewer')
 const stand=viewer.querySelector('.newsstand'),cover=stand.querySelector('.extra-cover')
 const flap=stand.querySelector('.extra-flap'),info=stand.querySelector('.extra-info')
 const editions=JSON.parse(door.dataset.editions)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const label=viewer.getAttribute('aria-label')
 let stack=[],previous
 function deliver(){
   if(!stack.length)stack=editions.slice()
   let pick=Math.floor(Math.random()*stack.length)
   if(stack[pick]===previous)pick=(pick+1)%stack.length
   previous=stack.splice(pick,1)[0]
   const [key,name,date,pages]=previous
   const base='media/print/'+key
   const title=name+', '+date
   const coverUrl=base+'.webp'
   cover.style.setProperty('--edition','url('+coverUrl+')')
   cover.style.aspectRatio=(key==='stacks'?1128:702)+' / 1450'
   cover.classList.toggle('magazine',key==='stacks')
   cover.href=info.querySelector('a').href=base+'.pdf'
   cover.setAttribute('aria-label','Read '+title+' as a PDF, '+pages+' pages')
   info.querySelector('p').textContent=name+' · '+date
   stand.getAnimations({subtree:true}).forEach(animation=>animation.cancel())
   if(reduced.matches)return
   // The folded newspaper's center travels from the newsroom to the
   // midpoint of the upper panel. The lower half swings down on its crease.
   const a=door.getBoundingClientRect(),b=cover.getBoundingClientRect()
   const x=a.left+a.width/2-b.left-b.width/2,y=a.top+a.height/2-b.top-b.height/4
   const peak=-Math.min(innerHeight*.09,76)
   const toss=(dx,dy,turn,scale)=>'translate('+dx+'px,'+dy+'px) rotate('+turn+'deg) scale('+scale+')'
   cover.animate([
     {transform:toss(x,y,545,.09),easing:'ease-out'},
     {transform:toss(x*.83,y*.43,361,.25),offset:.26},
     {transform:toss(x*.38,peak,165,.53),offset:.56,easing:'ease-out'},
     {transform:toss(-x*.05,12,-6,1.04),offset:.89},
     {transform:toss(0,0,0,1)}
   ],{duration:940})
   flap.animate([{transform:'rotateX(179deg)'},{transform:'rotateX(-5deg)',offset:.82},{transform:'rotateX(0deg)'}],
     {duration:555,delay:780,fill:'backwards',easing:'cubic-bezier(.4,0,.18,1)'})
   info.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],
     {duration:200,delay:1180,fill:'backwards'})
 }
 door.addEventListener('click',()=>{
   if(viewer.open)return
   stopPreview()
   viewer.classList.add('extra')
   viewer.setAttribute('aria-label','Stop the presses')
   viewer.showModal()
   deliver()
 })
 info.querySelector('button').addEventListener('click',deliver)
 stand.addEventListener('click',event=>{if(event.target===stand)viewer.close()})
 viewer.addEventListener('close',()=>{
   if(!viewer.classList.contains('extra'))return
   stand.getAnimations({subtree:true}).forEach(animation=>animation.cancel())
   viewer.classList.remove('extra')
   viewer.setAttribute('aria-label',label)
 })
})()
