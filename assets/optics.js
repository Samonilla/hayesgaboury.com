// Orthographic pixel renderer. Each group has an axial position, radius and material.
// Project onto the tilted lens axis and sample its barrel and glass in whole pixels.
;(()=>{
const host=document.querySelector('.instrument')
const view=host.querySelector('.model'), canvas=view.querySelector('canvas')
const ctx=canvas.getContext('2d')
if(!ctx)return
const W=canvas.width,H=canvas.height,picture=ctx.createImageData(W,H)
const {sin,cos,hypot,sqrt,abs,min,max,floor,round}=Math
const clamp=(x,lo=0,hi=1)=>min(hi,max(lo,x))
const ease=x=>x*x*(3-2*x)
const layers=[
 // mount, rotating collar, range window, zoom, function ring, focus and front element
 [-103,-96,29,'steel',0],[-96,-91,32,'grip',0],[-91,-85,33,'silver',1],
 [-85,-82,34,'green',1],[-82,-63,36,'silver',1],[-63,-60,36,'black',2],
 [-60,-55,38,'silver',2],[-55,-29,39,'switch',2],[-29,-26,40,'silver',3],
 [-26,9,41,'grip',3],[9,13,41,'steel',4],[13,34,42,'badge',4],
 [34,37,43,'black',5],[37,70,44,'grip',5],[70,73,44,'black',6],
 [73,81,45,'silver',6],[81,86,45,'green',7],[86,93,45,'silver',7],
 [93,96,42,'glass',8],[96,103,46,'rim',9]
]
function shades(list){
 return list.split(' ').map(s=>[0,2,4].map(i=>parseInt(s.slice(i,i+2),16)))
}
const day=shades('151310 262320 403d37 646157 8C886B b8b8a5 ddded1 f9faf1 ffffff 07342c 00533f 047C58 27af80 6eebbd b2ffe4 071315 142830')
const night=shades('010609 061523 102837 155070 39829a 6bb0b5 afdfde e1f4ee ffffff 032044 003f78 006dc2 00b7d2 38ead3 afffff 010917 001c31 773111 d56018 ffa343 ffe7b9')
const hash=(x,y)=>((Math.imul(x,32719)^Math.imul(y,18937)^Math.imul(x*y,197))>>>2)%997/997
const silver=[3,4,5,6,7,7,8,8,7,7,6,6,6,6,6,5,5,5,4,4,4,3,4,5]
const rubber=[0,1,2,2,3,3,4,4,3,3,3,2,2,2,2,1,1,1,1,0,0,1,2,2]
const glass=[15,15,16,16,9,9,10,9,16,16,10,11,10,9,16,15]
function optic(s,t,r,angle){
  // Emerald or cobalt anti-reflective coating, with a moving specular reflection.
  const rr=hypot(s,t)
  if(rr>.98)return 0
  if(rr>.91)return t>0?3:1
  if(rr>.885)return t>-.35?0:5
  if(rr>.84)return t>.45?4:1
  if(rr>.807)return t>.25?12:0
  if(rr>.765)return 0
  s=(s+.035)/.735
  t=t/.735
  const dist=hypot(s,t),a=Math.atan2(t,s)
  let k=glass[min(15,floor(dist*16))]
  if(dist>.97)k=15
  if(dist>.52&&dist<.91&&s-t<-.45)k=9
  if(dist>.73&&dist<.94&&t>.04&&s>-.4)k=t+s>.65?12:11
  if(dist>.85&&dist<.91&&t>.12&&s>-.2)k=t+s>.85?13:12
  // Glints on the curved glass and subtle aperture facets.
  if(dist>.29&&dist<.49)k=dist<.337?10:sin(a*9.0+dist*9)>.44?16:9
  if(dist<.305)k=15
  const line=t+.66+.41*s-.21*s*s+.07*angle
  if(dist<.94&&s<.33&&line>-.11&&line<.11)k=t<-.3?12:11
  if(dist<.94&&s<.07&&line>-.07&&line<.03)k=13
  if(dist<.91&&dist>.82&&t<-.15&&s<.1)k=13
  if(hypot(s+.43+angle*.08,t+.46)<.168)k=14
  if(hypot(s+.45+angle*.08,t+.5)<.105||hypot(s+.2+angle*.08,t+.26)<.06)k=8
  if(hypot(s-.46+angle*.02,t-.58)<.085)k=14
  if(hypot(s+.07,t-.12)<.07)k=11
  return k
}
function barrel(kind,u,t,r,depth,dither){
 const band=clamp(floor((t+1)*12+dither*.34),0,23),tone=silver[band]
 if(kind==='grip'){
   // Ribbing follows the circumference, parallel to the optical axis.
   const rib=(Math.asin(t)*r*.28+29)%1
   return rib>.77?0:rib>.46?max(1,rubber[band]-1):rib>.28?rubber[band]+1:rubber[band]
 }
 if(kind==='black'||kind==='rim')return rubber[band]
 if(kind==='green')return tone>=7?13:tone>=5?11:tone>=4?10:9
 if(kind==='steel')return tone-2
 if(kind==='switch'&&u>.13&&u<.84){
   const y=(t+.08)*r
   if(y>=-14&&y<=13){
     if(u<.19||u>.77||y<-12||y>11)return 1
     if(abs(y+7)<2||abs(y-4)<2)return u<.45?5:0
     if(abs(y+3)<1||abs(y-8)<1)return u<.55?3:1
     return 2
   }
 }
 if(kind==='badge'){
   const y=r*(t+.27)
   if(u>.15&&u<.84&&abs(y)<6){
     if(abs(y)>4||u<.22||u>.76)return 0
     return u<.34||y<-2||y>2||y>0&&u>.5?7:11
   }
   if(hypot((u-.5)*depth,(t-.24)*r)<6)return hypot((u-.5)*depth,(t-.24)*r)<4?2:0
 }
 return tone
}
function render(amount,x,y){
 const pal=document.documentElement.dataset.mode==='dark'?night:day
 const pixels=picture.data
 pixels.fill(0)
 const turn=.695-.32*amount+.215*x,side=sqrt(1-turn*turn)
 const tilt=.365-.1*amount+.23*y,C=cos(tilt),S=sin(tilt)
 const pieces=layers.map(([a,b,r,mat,id])=>{
   const shift=amount*(id-4.5)*(22+8*amount)
   const scale=1+(a+shift)*.00091*(1-.94*amount)
   return [(a+shift)*side,(b+shift)*side,r*scale,mat]
 })
 let left=1e4,right=-1e4,top=1e4,bottom=-1e4
 for(const [a,b,r] of pieces){
   const dx=r*hypot(turn*C,S),dy=r*hypot(turn*S,C)
   left=min(left,a*C-dx);right=max(right,b*C+dx)
   top=min(top,a*S-dy);bottom=max(bottom,b*S+dy)
 }
 const scale=min((W-13)/(right-left),(H-13)/(bottom-top))
 const x0=W/2-scale*(right+left)/2, y0=H/2-scale*(bottom+top)/2
 const black=pal[0],wire=clamp((amount-.15)/.78)
 function dot(i,k){
   const ink=pal[k]||black
   pixels[i]=ink[0];pixels[i+1]=ink[1];pixels[i+2]=ink[2];pixels[i+3]=255
 }
 // Far-to-near order gives the glass its nested rim and keeps the grips solid.
 for(const [a,b,r,mat] of pieces){
   const dx=(r+3)*hypot(turn*C,S),dy=(r+3)*hypot(turn*S,C)
   const xl=max(0,floor(x0+scale*(a*C-dx))-2),xr=min(W,round(x0+scale*(b*C+dx))+2)
   const yt=max(0,floor(y0+scale*(a*S-dy))-2),yb=min(H,round(y0+scale*(b*S+dy))+2)
   const edge=1.1/scale
   for(let py=yt;py<yb;py++){
     for(let px=xl;px<xr;px++){
       const i=4*(py*W+px)
       const u=((px-x0)*C+(py-y0)*S)/scale,v=((py-y0)*C-(px-x0)*S)/scale
       const q=abs(v)
       if(q>=r)continue
       const w=turn*sqrt(r*r-v*v),s=u+w,t=v/r
       if(s<a||u>b+w)continue
       const front=s>b
       const width=(b-a)/side,coord=(s-a)/(b-a)
       const radius=front?hypot((u-b)/turn,v):0
       const random=hash(px,py),dither=(px+py)%2
       let k
       const line=front?r-radius<edge:r-q<edge||s-a<edge&&width>5
       if(line)k=0
       else if(front){
         if(mat==='rim'||mat==='glass')k=optic((u-b)/turn/r,t,r,x)
         else if(radius<r*.58)k=radius<r*.47?9:0
         else k=t>0?2:1
       }else k=barrel(mat,coord,t,r,width,dither)
       if(mat==='green'&&pal===night&&k>=9)k=17+Math.min(3,k-9)
       if(wire>0){
         const hollow=front&&radius<r*.61
         const seam=front?abs(radius-r*.64)<edge:abs(s-b)<edge||abs(v)%9<edge*.5&&width>8
         const dissolve=.76*random+.24*px/W
         if(wire>dissolve){
           if(line||seam)k=pal===night?(mat==='green'?14:13):(mat==='green'?11:9)
           else if(hollow||random<.63)continue
           else k=pal===night?10:5
         }
       }
       dot(i,k)
     }
   }
 }
 // Two-pixel cut line for the assembled silhouette, thin spokes in the exploded view.
 const mask=new Uint8Array(W*H)
 for(let n=0;n<mask.length;n++)mask[n]=pixels[n*4+3]
 if(wire<.87){
   for(let n=W*2;n<mask.length-W*2;n++){
     if(mask[n])continue
     const edge=mask[n-1]||mask[n+1]||mask[n-W]||mask[n+W]
     const rim=mask[n-2]||mask[n+2]||mask[n-2*W]||mask[n+2*W]||mask[n-W+1]||mask[n+W-1]||mask[n-W-1]||mask[n+W+1]
     if(edge||rim&&wire<.22)dot(4*n,edge||pal===day?0:5)
   }
 }
 if(wire>.01&&wire<.98&&!reduced.matches){
   for(let i=0;i<110;i++){
     const phase=(hash(i,99)+wire)%1
     const px=floor(hash(i,7)*W+phase*8),py=floor(y0+(px-x0)*S/C+(hash(i,82)-.5)*H*.91+phase*12)
     if(px>=0&&px<W&&py>0&&py<H&&!mask[py*W+px])dot(4*(py*W+px),i%2?11:5)
   }
 }
 ctx.putImageData(picture,0,0)
}

 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let x=0,y=0,amount=0,raf=0,last=0,visible=true
 let target=0,yaw=0,pitch=0,transition=null,w=1,h=1
 function frame(){
   render(amount,x,y)
   view.setAttribute('aria-pressed',String(amount>.5))
   host.style.setProperty('--spread',amount.toFixed(3))
 }
 function tick(now){
   raf=0
   const dt=last?clamp(now-last,1,64):16
   last=now
   const blend=(a,b,ms)=>reduced.matches||Math.abs(b-a)<.001?b:b+(a-b)*Math.exp(-dt/ms)
   if(transition){
     const t=reduced.matches?1:clamp((now-transition.start)/transition.duration)
     amount=t===1?target:transition.from+(target-transition.from)*ease(t)
     if(t===1)transition=null
   } else amount=blend(amount,target,83)
   x=blend(x,yaw,88);y=blend(y,pitch,88)
   frame()
   if(transition||amount!==target||x!==yaw||y!==pitch)schedule()
   else last=0
 }
 function schedule(){
   if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(tick)
 }
 function resize(){
   w=Math.max(1,view.clientWidth);h=Math.max(1,view.clientHeight)
   schedule()
 }
 let armed=false,drag=null
 function move(value,horizontal=0,vertical=0){
   const v=clamp(value),u=horizontal*(1-v),w=vertical*(1-v)
   if(!transition&&target===v&&yaw===u&&pitch===w)return
   transition=null
   target=v;yaw=u;pitch=w
   schedule()
 }
 function set(value){armed=false;move(value)}
 function toggle(value){
   if(reduced.matches||Math.abs(value-amount)<.01){set(value);return}
   armed=false;yaw=0;pitch=0;target=value
   transition={start:performance.now(),from:amount,duration:(value?720:640)*Math.sqrt(Math.abs(value-amount))}
   schedule()
 }
 // The model itself is the only target. A tap or a keyboard press changes the view.
 view.addEventListener('keydown',e=>{
   if(e.metaKey||e.ctrlKey||e.altKey)return
   if(e.key==='Enter'||e.key===' '){
     if(!e.repeat)toggle(target>.5?0:1)
   }else if(e.key==='ArrowRight'||e.key==='ArrowLeft')set(clamp(target+(e.key==='ArrowRight'?.1:-.1)))
   else if(e.key==='Home'||e.key==='End')toggle(e.key==='Home'?0:1)
   else return
   e.preventDefault()
 })
 view.addEventListener('click',e=>{if(e.detail===0)toggle(target>.5?0:1)})
 view.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return
   view.setPointerCapture(e.pointerId)
   drag={start:e.clientX,amount,goal:target,moved:false}
   armed=false
 })
 view.addEventListener('pointerup',e=>{
   if(!drag||!e.isPrimary)return
   if(!drag.moved)toggle(drag.goal>.5?0:1)
   drag=null
 })
 view.addEventListener('lostpointercapture',()=>{drag=null})
 window.addEventListener('pointermove',e=>{
   if(!visible||!e.isPrimary||document.querySelector('dialog[open]'))return
   if(drag){
     const delta=e.clientX-drag.start
     if(Math.abs(delta)>4)drag.moved=true
     if(drag.moved)set(drag.amount+delta/(.65*w))
     return
   }
   if(reduced.matches||e.pointerType!=='mouse')return
   const rect=view.getBoundingClientRect()
   const u=(e.clientX-rect.left)/w*2-1,v=(e.clientY-rect.top)/h*2-1
   const radius=Math.hypot(u,v*.78)
   if(!armed&&radius<.88&&view.contains(e.target))armed=true
   if(!armed)return
   move(ease(clamp((radius-.54)/.65)),clamp(u,-1,1),clamp(v,-1,1))
 },{passive:true})
 // Let visitors see the breakdown just by passing the lens on the way to the work.
 const touch=matchMedia('(hover: none) and (pointer: coarse)')
 let scrolling=false
 window.addEventListener('scroll',()=>{
   if(reduced.matches||!visible||drag||scrolling||document.querySelector('dialog[open]'))return
   scrolling=true
   requestAnimationFrame(()=>{
     scrolling=false
     const rect=view.getBoundingClientRect()
     const center=rect.top+rect.height*.5
     const trigger=touch.matches?innerHeight*.37:Math.min(innerHeight*.33,rect.height*.68)
     const n=scrollY===0?0:clamp((trigger-center)/(trigger*.85))
     if(n>0||scrollPull){scrollPull=n>0;move(ease(n))}
   })
 },{passive:true})
 let scrollPull=false
 reduced.addEventListener('change',()=>{set(target);schedule()})
 new MutationObserver(schedule).observe(document.documentElement,{attributes:true,attributeFilter:['data-mode']})
 new ResizeObserver(resize).observe(view)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)schedule()}).observe(view)
 document.addEventListener('visibilitychange',schedule)

 view.setAttribute('role','button')
 view.setAttribute('aria-label','Show the parts of the 70–200 mm lens')
 view.tabIndex=0
 resize()
 frame()
 host.classList.add('ready')
})()
