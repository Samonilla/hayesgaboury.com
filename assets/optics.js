// Orthographic pixel renderer. Each group has an axial position, radius and material.
// Project onto the tilted lens axis and sample its barrel and glass in whole pixels.
function createLens(onClick){
const host=document.querySelector('.instrument')
const view=host.querySelector('.model'), canvas=view.querySelector('canvas')
const ctx=canvas.getContext('2d')
if(!ctx)return
const W=canvas.width,H=canvas.height,picture=ctx.createImageData(W,H)
const mask=new Uint8Array(W*H)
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
function optic(s,t,angle,spin){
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
  if(dist>.29&&dist<.49)k=dist<.337?10:sin((a-spin+dist)*9)>.44?16:9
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
function barrel(kind,u,t,r,depth,dither,spin){
 const band=clamp(floor((t+1)*12+dither*.34),0,23),tone=silver[band]
 // Keep highlights in world space while the grips, switches and badge turn.
 const azimuth=Math.asin(t)-spin
 if(kind==='grip'){
   const rib=(azimuth*64/(2*Math.PI)+96)%1
   return rib>.77?0:rib>.46?max(1,rubber[band]-1):rib>.28?rubber[band]+1:rubber[band]
 }
 if(kind==='black'||kind==='rim')return rubber[band]
 if(kind==='green')return tone>=7?13:tone>=5?11:tone>=4?10:9
 if(kind==='steel')return tone-2
 if(cos(azimuth)<0)return tone
 t=sin(azimuth)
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
// Retelescope the same barrel sections into the canopy, deck, rim and emitter.
// Each entry gives the new end coordinate and the radius for that section.
const hull=[[-47,9],[-45,15],[-41,21],[-36,26],[-28,31],[-18,35],[-15,39],[-11,41],
 [-8,47],[-5,55],[-2,63],[1,72],[4,80],[7,87],[16,89],[19,86],[22,77],[25,61],[28,41],[32,23]]
const chrome=shades('060d20 101c3d 20375c 386181 5c95a1 8fc5c5 c8e4d9 e8ffed ffffff 073154 084567 086a84 0d9b9e 2fe8cf a4fff4 051326 0a2852 e0521d f99037 ffc451 ffffad')
function saucer(j,t,u,front,spin){
 const v=abs(t),stripe=floor((t+1)*11)
 if(j<6){
   if(v>.83)return 10
   if(t>.33&&t<.61&&j<5)return t>.52?14:13
   if(t<-.52)return 12
   if(j===5&&u>.63)return 12
   return j===0?14:j<3?12:11
 }
 if(j===14){
   const light=(Math.asin(t)*4.5-spin+120)%1
   if(!front&&u>.2&&u<.8&&light<.52)return light<.32?20:18
   return v>.87?4:2
 }
 if(j>=16){
   if(j===19)return front?14:13
   if(j===18)return 1
   return j===16?5:v<.6?3:1
 }
 if(j===6||j===12||j===15)return v<.72?14:12
 if(j===7)return 1
 if(front)return 3
 return clamp(silver[stripe]-(j>10?2:1)+(t>.37&&t<.57?2:0),2,8)
}
function render(amount,spin,form=0){
 const pal=form>.45?chrome:document.documentElement.dataset.mode==='dark'?night:day
 const pixels=picture.data
 pixels.fill(0)
 const yaw=sin(spin)
 const turn=(.695-.32*amount+.17*yaw)*(1-form)+form*.205,side=sqrt(1-turn*turn)
 const tilt=(.365-.17*amount+.12*sin(2*spin))*(1-form)+form*Math.PI/2,C=cos(tilt),S=sin(tilt)
 const pieces=layers.map(([a,b,r,mat,id],j)=>{
   const shift=amount*(id-4.5)*(22+8*amount)
   const scale=1+(a+shift)*.00091*(1-.94*amount)
   const mix=(from,to)=>from*(1-form)+to*form
   return [mix(a+shift,j?hull[j-1][0]:-49)*side,mix(b+shift,hull[j][0])*side,mix(r*scale,hull[j][1]),mat]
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
 for(const [j,[a,b,r,mat]] of pieces.entries()){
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
       if(form>.6)k=line&&j>=6?0:saucer(j,t,coord,front,spin)
       else if(line)k=0
       else if(front){
         if(mat==='rim'||mat==='glass')k=optic((u-b)/turn/r,t,yaw,spin)
         else if(radius<r*.58)k=radius<r*.47?9:0
         else k=t>0?2:1
       }else k=barrel(mat,coord,t,r,width,dither,spin)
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

// One full turn per cycle. Let the lens read as a whole before the rings
// separate, dissolve into outlines and ease back into place.
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const viewer=document.querySelector('#viewer')
const period=10000,interval=1000/24
let elapsed=0,last=null,raf=0,visible=false,flying=false
function paint(){
 if(flying)return
 const t=elapsed/period
 const spread=ease(clamp((t-.27)/.24))*ease(clamp((.79-t)/.24))
 render(spread,t*Math.PI*2)
}
function tick(now){
 const dt=now-last
 if(dt>=interval){
   elapsed=(elapsed+dt)%period
   last=now
   paint()
 }
 raf=requestAnimationFrame(tick)
}
function sync(){
 const run=visible&&!document.hidden&&!viewer.open&&!reduced.matches&&!flying&&!document.documentElement.matches('.opening,.gravity-on,.bios-on')
 if(run&&!raf){
   last=performance.now()
   raf=requestAnimationFrame(tick)
 }else if(!run&&raf){
   cancelAnimationFrame(raf)
   raf=0
 }
 view.setAttribute('aria-label',flying?'Double-click to end alien abduction':'Double-click to turn the lens into a spacecraft')
}
view.disabled=false
view.addEventListener('click',onClick)
reduced.addEventListener('change',()=>{
 elapsed=0
 paint()
 sync()
})
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(view)
new MutationObserver(sync).observe(viewer,{attributes:true,attributeFilter:['open']})
new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['data-mode']})
new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['class']})
document.addEventListener('visibilitychange',sync)
paint()
sync()
host.classList.add('ready')
return {
 fly(form,time,x,y,scale){
   if(!flying){flying=true;sync()}
   const t=elapsed/period
   const spread=ease(clamp((t-.27)/.24))*ease(clamp((.79-t)/.24))
   // Fan the groups apart before the long axis tips upright.
   const open=spread*(1-form)+.38*sin(form*Math.PI)
   // Three complete turns bring the rings back to the original angle.
   render(min(1,open),(t+3*time/11.4)*Math.PI*2,form)
   canvas.style.transform='translate('+round(x)+'px,'+round(y)+'px) scale('+scale+')'
 },
 restore(){
   flying=false
   canvas.style.transform=''
   paint()
   sync()
 }
}
}
