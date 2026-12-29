// Inspect Element. All the breakage lives in a disposable dialog.
;(()=>{
 const trigger=document.getElementById('gravity')
 if(!trigger)return
 const root=document.documentElement
 const {min,max,sin,cos,abs,round,floor,random,PI}=Math
 const clamp=(x,a=0,b=1)=>min(b,max(a,x))
 const mix=(a,b,t)=>a+(b-a)*t
 function ease(x,a,b){
   const t=clamp((x-a)/(b-a))
   return t*t*(3-2*t)
 }

 // Separate the real page along its glyphs, images and rules. Ranges give
 // each piece its position even when a line wraps, with no edits to the DOM.
 function fragments(layer,width,ground){
   const bodies=[],photos=[],range=new Range()
   const page=document.querySelector('.wrap')
   const part=(x,y,w,h)=>{
     const el=document.createElement('span')
     el.className='g-part'
     const body={el,x:x+w/2,y:y+h/2,w,h}
     bodies.push(body)
     return body
   }
   function text(node){
     const parent=node.parentElement
     if(parent.closest('[hidden],.street,.visually-hidden,svg,.movie,.timeline'))return
     const style=getComputedStyle(parent)
     if(style.visibility==='hidden'||style.clipPath!=='none')return
     const title=parent.closest('h1,h2,.mail')
     const all=parent.closest('header,.filters,.more,.foot')
     const box=parent.getBoundingClientRect()
     if(!box.height||(!title&&!all&&(box.bottom<0||box.top>ground)))return
     const re=title?/\S/gu:all?/\S[^\n]*?(?=\s*$)/gu:/\S+/gu
     for(const match of node.data.matchAll(re)){
       range.setStart(node,match.index)
       range.setEnd(node,match.index+match[0].length)
       const r=range.getBoundingClientRect()
       if(!r.height||r.top>ground||(!title&&!all&&r.bottom<0))continue
       const p=part(r.left,r.top,r.width,r.height)
       p.el.textContent=match[0]
       Object.assign(p.el.style,{font:style.font,color:style.color,letterSpacing:style.letterSpacing,
         textDecoration:style.textDecoration,textUnderlineOffset:style.textUnderlineOffset})
       if(parent.closest('header'))p.header=true
     }
   }
   const walker=document.createTreeWalker(page,NodeFilter.SHOW_TEXT)
   while(walker.nextNode())if(walker.currentNode.data.trim())text(walker.currentNode)
   // In night mode the masthead is a pair of pixel-art SVG strips.
   for(const strip of page.querySelectorAll('.lettering')){
     const r=strip.getBoundingClientRect()
     if(!r.width)continue
     const units=strip.viewBox.baseVal.width
     for(let x=0;x<units;x+=8){
       const p=part(r.left+r.width*x/units,r.top,r.width*7/units,r.height)
       const letter=strip.cloneNode(true)
       letter.removeAttribute('class')
       letter.setAttribute('viewBox',x+' 0 7 9')
       p.el.style.color=getComputedStyle(strip).color
       p.el.append(letter)
     }
   }
   for(const icon of page.querySelectorAll('header svg, .model canvas')){
     const r=icon.getBoundingClientRect()
     if(!r.width)continue
     const p=part(r.left,r.top,r.width,r.height)
     const copy=icon.cloneNode(true)
     if(icon.tagName==='CANVAS'){
       copy.getContext('2d').drawImage(icon,0,0)
       p.photo=true
     }else{
       p.header=true
       copy.removeAttribute('class')
       p.el.style.color=getComputedStyle(icon).color
     }
     p.el.append(copy)
   }
   for(const line of page.querySelectorAll('footer,.foot,.thoughts,.editions')){
     const r=line.getBoundingClientRect(),style=getComputedStyle(line)
     if(r.top<0||r.top>ground||!parseFloat(style.borderTopWidth))continue
     const n=Math.ceil(r.width/112)
     for(let i=0;i<n;i++){
       const p=part(r.left+i*r.width/n,r.top,r.width/n,parseFloat(style.borderTopWidth))
       p.el.style.background=style.borderTopColor
       p.rule=true
     }
   }

   // Use the loaded thumbnails only. A trip to the footer must never fetch
   // the entire photo archive or start a movie.
   const pictures=[...page.querySelectorAll('.entry img')].reverse()
   const limit=clamp(round(width/85),10,21)
   for(const image of pictures){
     if(!image.complete||!image.naturalWidth)continue
     const r=image.getBoundingClientRect()
     if(!r.width||r.top>ground||(r.bottom<0&&photos.length>=limit))continue
     photos.push({r,src:image.currentSrc||image.src,position:getComputedStyle(image).objectPosition})
   }
   // Reprints from the same roll fill out small galleries. If the connection
   // is still catching up, borrow the two small About thumbnails.
   const roll=photos.length?photos.slice():['38-640','sideline-640'].map(name=>({
     src:'media/photos/about/'+name+'.webp',position:'center'
   }))
   for(let i=photos.length;i<limit;i++){
     const pic=roll[i%roll.length],h=min(195,width*.28)
     photos.push({...pic,r:{width:h*1.26,height:h,left:random()*width-h*.63,top:-h-200}})
   }
   const spot=width/2-55
   photos.forEach(({r,src,position},i)=>{
     const p=part(r.left,r.top,r.width,r.height)
     p.el.classList.add('g-print')
     p.el.style.backgroundImage='url("'+src+'")'
     p.el.style.backgroundPosition=position
     p.photo=true
     // The last print lands squarely on the photographer.
     if(i===photos.length-1||i===photos.length-3){
       p.aim=spot+(i===photos.length-1?0:20)
       p.front=i===photos.length-1
     }
   })
   const batch=document.createDocumentFragment()
   for(const p of bodies){
     Object.assign(p.el.style,{width:p.w+'px',height:p.h+'px'})
     batch.append(p.el)
   }
   layer.append(batch)
   return bodies
 }

 // Compute contacts in landing order. Each object contributes to a short
 // stretch of the floor. Prints can overlap in depth, like a shuffled deck.
 // Using a clock instead of integration lets Undo run the exact path backwards.
 function physics(parts,w,h){
   const gravity=max(h*3.55,1200)
   const paperFloor=new Float32Array(60).fill(h),typeFloor=paperFloor.slice()
   for(const p of parts){
     const above=p.y+p.h/2<0
     const card=p.photo,sgn=random()<.5?-1:1
     const size=clamp(min(w*.38,h*.315),135,256)
     p.scale=card?min(1.22,size/max(p.w,p.h)):min(1,w*.32/p.w,h*.11/p.h)
     p.delay=above?(p.header?1.22:.2+random()*.98):random()*.27
     if(card)p.el.style.setProperty('--rim',clamp(4/p.scale,3,10)+'px')
     if(p.front)p.delay=above?.15:.11
     if(above){
       // Compress long galleries into one cascade. Header and title pieces
       // arrive last, still lined up in their original reading order.
       p.scale=min(p.scale,card?1:.95)
       p.y=-p.h*p.scale/2-14-(p.header?0:random()*130)
     }
     p.start=above?p.scale:1
     p.angle=sgn*(card?.12+random()*.51:random()*(p.rule?.35:1.55))
     p.arc=sgn*(card?.4:1.1)*random()
     const xRadius=min(w/2,(abs(cos(p.angle))*p.w+abs(sin(p.angle))*p.h)*p.scale/2)
     p.radius=(abs(cos(p.angle))*p.h+abs(sin(p.angle))*p.w)*p.scale/2
     p.dest=clamp(p.aim??(p.x+sgn*random()*min(w*.19,170)),xRadius,w-xRadius)
     p.left=clamp(floor((p.dest-xRadius*.63)*60/w),0,59)
     p.right=clamp(floor((p.dest+xRadius*.63)*60/w),0,59)
     p.hit=p.delay+Math.sqrt(2*max(1,h-p.radius-p.y)/gravity)
   }
   parts.sort((a,b)=>a.hit-b.hit)
   parts.forEach((p,i)=>{
     const floorMap=p.photo?paperFloor:typeFloor
     let level=h
     for(let j=p.left;j<=p.right;j++)level=min(level,floorMap[j])
     p.end=max(p.y,(p.front?h+9:level)-p.radius)
     const depth=p.rule?1:p.photo?p.radius*.43:p.radius*.48
     for(let j=p.left;j<=p.right;j++)floorMap[j]=max(h*(p.photo?.8:.83),level-depth)
     p.air=max(.13,Math.sqrt(2*(p.end-p.y)/gravity))
     p.el.style.zIndex=p.front?parts.length+1:i+1
   })
   return time=>{
     for(const p of parts){
       const t=time-p.delay,q=clamp(t/p.air),since=t-p.air
       if((t<0&&p.last<0)||(since>.58&&p.last>p.air+.58))continue
       p.last=t
       const slide=ease(q,0,1)
       let angle=p.angle*q+p.arc*sin(q*PI)
       let y=mix(p.y,p.end,q*q)
       if(since>0){
         // Two diminishing parabolic rebounds and a final rock on the edge.
         const u=clamp(since/.34),v=clamp((since-.34)/.18)
         y-=min(55,(p.end-p.y)*.12)*(4*u*(1-u)+.9*v*(1-v))
         angle+=.24*sin(since*23)*Math.exp(-8*since)
       }
       const x=mix(p.x,p.dest,slide)
       const scale=mix(p.start,p.scale,ease(q,.04,.92))
       p.el.style.transform='translate3d('+(x-p.w/2)+'px,'+(y-p.h/2)+'px,0) rotate('+angle+'rad) scale('+scale+')'
     }
   }
 }

 // A jacket sleeve, articulated elbow, cuff and pointing hand on the same
 // two-pixel grid as the photographer. He misses twice before hitting Undo.
 function arm(canvas,button){
   const ctx=canvas.getContext('2d')
   const target=button.getBoundingClientRect().left+button.offsetWidth/2-canvas.getBoundingClientRect().left
   const outline='#1a1118',skin='#f7c7b0'
   function stroke(x,y,a,b,r,c){
     const n=max(abs(a-x),abs(b-y),1)
     ctx.fillStyle=c
     for(let j=0;j<=n;j++){
       ctx.fillRect(round(mix(x,a,j/n))-r,round(mix(y,b,j/n))-r,r*2+1,r*2+1)
     }
   }
   return t=>{
     ctx.clearRect(0,0,112,77)
     if(t<0)return
     const q=ease(t,0,.5),reach=ease(t,.36,1.4)
     const tap=sin(PI*ease(t,.52,.86))+sin(PI*ease(t,.89,1.19))
     const hit=ease(t,1.38,1.55)
     const x=round(32+q*16+reach*(target/2-48)+tap*5)
     const y=round(52-q*26+tap*18+hit*40)
     const wrist=x-11,elbow=round(mix(24,54,reach))
     const lift=round(52-q*20+hit*10)
     for(const [r,c] of [[6,outline],[5,'#995117'],[3,'#cc8434']]){
       stroke(26,48,elbow,lift,r,c)
       stroke(elbow,lift,wrist,y-11,r,c)
     }
     stroke(wrist-3,y-15,wrist-6,y-7,2,outline)
     stroke(wrist-3,y-15,wrist-6,y-7,1,'#ffdf9c')
     for(const [r,c] of [[1,outline],[0,skin]]){
       stroke(wrist,y-11,x-4,y-10,r+4,c)
       stroke(x-8,y-10,x-8,y-5,r+2,c)
       stroke(x-4,y-10,x-4,y-5,r+2,c)
       stroke(x,y-11,x,y-2,r+2,c)
       stroke(x-9,y-15,x-6,y-16,r+1,c)
     }
     stroke(x-3,y-7,x-3,y-4,0,'#ab7367')
     stroke(x-7,y-7,x-7,y-4,0,'#ab7367')
     stroke(x,y-3,x,y-2,1,'#ffdec9')
     // A little burst of paper where the arm breaks through.
     if(q<1)for(let i=0;i<6;i++){
       const u=round(26+(i-2.5)*11*q),v=round(46-24*sin(PI*q)-i%3*6*q)
       stroke(u,v,u+2,v-1,0,'#fff9e6')
     }
   }
 }
 function play(){
   if(root.classList.contains('gravity-on'))return
   const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
   const scene=document.createElement('dialog')
   if(!scene.showModal)return
   const origin=scrollY
   scene.id='gravity-scene'
   scene.setAttribute('aria-label','Inspect Element')
   scene.innerHTML=`
     <div class="g-world" aria-hidden="true"><div class="g-fall" hidden></div></div>
     <div class="g-desk">
       <div class="g-file" aria-hidden="true"><b>×</b>gravity.css</div>
       <div class="g-hayes" aria-hidden="true"></div>
       <div class="g-bar">
         <svg viewBox="0 0 18 18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5">
           <path stroke-dasharray="3 2" d="M6 15H2V2h13v4"/><path fill="currentColor" d="m8 8 8 3-4 1-1 4z"/>
         </svg>
         <span>Elements</span><b>Console</b><span>Sources</span><span>Network</span>
         <button data-undo type="button" hidden>Undo</button>
         <button class="g-close" type="button" aria-label="Close and restore page" autofocus>
           <span>Esc</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m2 2 12 12M14 2 2 14" stroke="currentColor" stroke-width="2"/></svg>
         </button>
       </div>
       <div class="g-code" aria-hidden="true"><span></span><i></i></div>
       <div class="g-reply" role="status"></div>
       <canvas class="g-arm" width="112" height="77" aria-hidden="true"></canvas>
     </div>`
   const get=s=>scene.querySelector(s)
   const desk=get('.g-desk'),hayes=get('.g-hayes'),fall=get('.g-fall')
   const command=get('.g-code span'),file=get('.g-code i'),reply=get('.g-reply')
   const undo=get('[data-undo]'),armCanvas=get('.g-arm')
   const sheet=document.querySelector('link[rel=preload][href*="assets/hayes.png"]')
   if(sheet)hayes.style.backgroundImage='url("'+sheet.href+'")'
   document.body.append(scene)
   scene.showModal()
   const width=scene.clientWidth,height=scene.clientHeight,dock=desk.offsetHeight
   root.style.setProperty('--g-dock',dock+'px')
   root.classList.add('gravity-on')
   const start=performance.now()
   let frame,fallAt,reach,deadline,lastTyped,still
   function close(){
     clearTimeout(deadline)
     clearTimeout(still)
     cancelAnimationFrame(frame)
     window.removeEventListener('resize',resized)
     window.removeEventListener('pagehide',close)
     root.classList.remove('gravity-on')
     root.style.removeProperty('--g-dock')
     scene.close()
     scene.remove()
     trigger.focus({preventScroll:true})
     if(scrollY!==origin)window.scrollTo({top:origin,behavior:'instant'})
   }
   function resized(){
     if(abs(width-scene.clientWidth)>2||abs(height-scene.clientHeight)>2)close()
   }
   scene.oncancel=e=>{e.preventDefault();close()}
   undo.onclick=get('.g-close').onclick=close
   window.addEventListener('resize',resized)
   window.addEventListener('pagehide',close)
   // A tab suspended midway through the joke should never trap visitors.
   deadline=setTimeout(close,8500)

   function drop(){
     const parts=fragments(fall,width,height-dock)
     fallAt=physics(parts,width,height-dock)
     scene.classList.add('g-deleted')
     fall.hidden=undo.hidden=false
     reach=arm(armCanvas,undo)
     reply.textContent='× ReferenceError: floor is undefined'
   }
   function tick(now){
     const elapsed=(now-start)/1000
     const t=reduced?(elapsed<1?1.34:elapsed<3.25?5.86:7.2):elapsed
     const step=clamp((t-.21)/.89),press=ease(t,1.16,1.38)
     let pose=step<1?floor(step*15)%8:11
     const reverse=ease(t,5.98,6.76)
     const typed=floor(20*clamp(t-.28))
     if(typed!==lastTyped){
       command.textContent='delete '.slice(0,typed)
       file.textContent='"gravity.css"'.slice(0,max(0,typed-7))
       lastTyped=typed
     }
     if(t>=1.45&&!fallAt)drop()
     if(fallAt){
       const down=min(t-1.45,2.7)*(1-reverse)
       fallAt(down)
       fall.classList.toggle('g-loose',down>.16)
       const crush=ease(down,.73,.94)
       hayes.style.transform='scaleY('+(1-crush)+')'
       pose=down<.3?11:0
       reach(t<6.05?t-4.18:-1)
       scene.classList.toggle('g-pressed',t>=5.73&&t<6.05)
       if(t>=6.05&&!undo.hidden){
         reply.textContent='✓ gravity.css restored'
         undo.hidden=true
         scene.classList.remove('g-deleted')
         get('.g-world').style.background='var(--paper)'
       }
     }else{
       hayes.style.transform='translateX('+(-145*(1-step)-9*(1-press))+'px)'
     }
     hayes.style.setProperty('--frame',pose)
     if(t>=6.76){
       fall.hidden=true
       get('.g-world').style.background=''
       scene.classList.add('leaving')
     }
     if(t>=7.1)close()
     else if(reduced)still=setTimeout(()=>tick(performance.now()),1000*((elapsed<1?1:3.25)-elapsed))
     else frame=requestAnimationFrame(tick)
   }
   frame=requestAnimationFrame(tick)
 }
 trigger.addEventListener('click',play)
})()
