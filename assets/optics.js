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
const telephoto=[
 // mount, rotating collar, range window, zoom, function ring, focus and front element
 [-103,-96,29,'steel',0],[-96,-91,32,'grip',0],[-91,-85,33,'silver',1],
 [-85,-82,34,'green',1],[-82,-63,36,'silver',1],[-63,-60,36,'black',2],
 [-60,-55,38,'silver',2],[-55,-29,39,'switch',2],[-29,-26,40,'silver',3],
 [-26,9,41,'grip',3],[9,13,41,'steel',4],[13,34,42,'badge',4],
 [34,37,43,'black',5],[37,70,44,'grip',5],[70,73,44,'black',6],
 [73,81,45,'silver',6],[81,86,45,'green',7],[86,93,45,'silver',7],
 [93,96,42,'glass',8],[96,103,46,'rim',9]
]
// Keep each section on the same moving ring across all three lenses and the UFO.
function profile(start,rows){
 return rows.map(([end,r,material],j)=>{
   const section=[start,end,r,material,telephoto[j][4]]
   start=end
   return section
 })
}
const wide=profile(-46,[
 [-42,28,'steel'],[-40,31,'black'],[-38,32,'matte'],[-36,33,'black'],
 [-23,34,'window'],[-22,35,'black'],[-20,36,'matte'],[-11,36,'grip'],
 [-9,37,'black'],[-3,38,'scale'],[-1,39,'black'],[19,40,'coarse'],
 [21,40,'black'],[24,41,'gold'],[26,41,'black'],[33,41,'matte'],
 [35,41,'black'],[38,41,'matte'],[41,39,'glass'],[45,42,'rim']
])
const standard=profile(-66,[
 [-61,30,'steel'],[-59,32,'black'],[-54,34,'mount'],[-52,35,'black'],
 [-32,35,'panel'],[-29,36,'black'],[-24,38,'ticks'],[5,41,'grip'],
 [8,41,'black'],[13,42,'matte'],[15,42,'black'],[34,43,'grip'],
 [37,43,'black'],[46,43,'knurl'],[48,43,'black'],[52,43,'red'],
 [54,43,'black'],[59,43,'matte'],[62,41,'glass'],[66,44,'rim']
])
function shades(list){
 return list.split(' ').map(s=>[0,2,4].map(i=>parseInt(s.slice(i,i+2),16)))
}
const day=shades('151310 262320 403d37 646157 8C886B b8b8a5 ddded1 f9faf1 ffffff 07342c 00533f 047C58 27af80 6eebbd b2ffe4 071315 142830')
const night=shades('010609 061523 102837 155070 39829a 6bb0b5 afdfde e1f4ee ffffff 032044 003f78 006dc2 00b7d2 38ead3 afffff 010917 001c31 773111 d56018 ffa343 ffe7b9')
// Barrel tones, coated glass, aperture shadows, then the engraved trim.
const graphite='0b0c10 191a20 2a2b30 404147 575961 848894 c5c6c9 efede8 ffffff '
const moonlit='040910 111b29 203145 344c61 50718a 81a1b3 bbd0e0 e5f4fc ffffff '
const amber='4c1b19 873419 bf501c f38c27 ffc363 ffe7ad 120e14 30121b 805119 be8538 efba59 ffe59c'
const violet='231853 36319c 484cdb 6b7bff ada1ff d3eaff 090822 141438 771426 bd1931 fa2f40 ff6861'
const lenses=[
 {name:'70–200 mm',layers:telephoto,turn:.695,glass:.735,day,night},
 {name:'Canon EF-S 10–22 mm f/3.5–4.5',layers:wide,turn:.54,glass:.625,
  day:shades(graphite+amber),night:shades(moonlit+amber)},
 {name:'Canon RF 24–70 mm f/2.8',layers:standard,turn:.61,glass:.872,
  day:shades(graphite+violet),night:shades(moonlit+violet)}
]
const hash=(x,y)=>((Math.imul(x,32719)^Math.imul(y,18937)^Math.imul(x*y,197))>>>2)%997/997
const silver=[3,4,5,6,7,7,8,8,7,7,6,6,6,6,6,5,5,5,4,4,4,3,4,5]
const rubber=[0,1,2,2,3,3,4,4,3,3,3,2,2,2,2,1,1,1,1,0,0,1,2,2]
const glass=[15,15,16,16,9,9,10,9,16,16,10,11,10,9,16,15]
function optic(s,t,angle,spin,lens){
  const rr=hypot(s,t)
  if(rr>.98)return 0
  if(lens.layers===wide){
    // Deep recessed glass, concentric ridges and markings on the retaining ring.
    if(rr>.925)return t>0?3:1
    if(rr>.885)return 0
    if(rr>.795){
      const a=Math.atan2(t,s)-spin
      return abs(sin(a*2))>.78&&sin(a*68)>.03?6:2
    }
    if(rr>.66)return rr>.74||t<0?0:3
  }else if(lens.layers===standard){
    if(rr>.94)return t>.2?4:2
    if(rr>.89)return 0
  }else{
    if(rr>.91)return t>0?3:1
    if(rr>.885)return t>-.35?0:5
    if(rr>.84)return t>.45?4:1
    if(rr>.807)return t>.25?12:0
    if(rr>.765)return 0
  }
  s=(s+.035)/lens.glass
  t=t/lens.glass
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
 if(kind==='grip'||kind==='coarse'){
   const rib=(azimuth*(kind==='coarse'?44:64)/(2*Math.PI)+96)%1
   return rib>.77?0:rib>.46?max(1,rubber[band]-1):rib>.28?rubber[band]+1:rubber[band]
 }
 if(kind==='black'||kind==='rim')return rubber[band]
 if(kind==='green')return tone>=7?13:tone>=5?11:tone>=4?10:9
 if(kind==='steel')return tone-2
 if(kind==='red')return tone>=7?20:tone>=5?19:tone>=4?18:17
 if(kind==='gold')return cos(azimuth*84)>.52?17:tone>=7?20:tone>=5?19:18
 const matte=max(1,tone-4)
 if(kind==='knurl'){
   const cross=cos(azimuth*64)*cos(u*depth*1.7)
   return cross<-.3?0:cross>.3?matte+1:matte-1
 }
 if(kind==='scale'||kind==='ticks'){
   const mark=cos(azimuth*20)>.94&&u<.75||cos(azimuth*80)>.86&&u<.31
   return kind==='scale'?(mark?0:tone-1):(mark?6:matte)
 }
 if(kind==='matte')return matte
 if(kind==='mount')return cos(azimuth)>.998?19:matte
 if(kind==='panel'||kind==='window'){
   const y=sin(azimuth)*r
   if(cos(azimuth)<0||u<.16||u>.84)return matte
   if(kind==='window'&&abs(y+12)<10){
     if(abs(y+12)>8||u<.27||u>.73)return 1
     return abs(y+12)<1?19:cos(y*1.5)>.72?6:0
   }
   if(kind==='panel'&&abs(y+14)<9){
     if(abs(y+14)>7||u<.25||u>.75)return 0
     return abs(y+14)<2?1:u<.5?4:2
   }
   if(y>2&&y<19&&cos(y*1.6)>-.25){
     if(u>.33&&u<.53)return 7
     if(u>.62&&u<.75&&y<15)return 5
   }
   return matte
 }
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
const mix=(a,b,t)=>a+(b-a)*t
function render({from,to,blend,lens},amount,spin,form=0){
 const dark=document.documentElement.dataset.mode==='dark'
 const mode=dark?'night':'day'
 let pal=lens[mode]
 if(form>.45)pal=chrome
 else if(blend>0&&blend<1){
   pal=pal.map((color,i)=>{
     const a=from[mode][i]||color,b=to[mode][i]||color
     return a.map((v,c)=>round(mix(v,b[c],blend)))
   })
 }
 const pixels=picture.data
 pixels.fill(0)
 const yaw=sin(spin)
 const face=mix(from.turn,to.turn,blend)
 const turn=mix(face*(1-amount)+.375*amount+.17*yaw,.205,form),side=sqrt(1-turn*turn)
 const tilt=(.365-.17*amount+.12*sin(2*spin))*(1-form)+form*Math.PI/2,C=cos(tilt),S=sin(tilt)
 const pieces=lens.layers.map(([,,,mat,id],j)=>{
   const start=from.layers[j],end=to.layers[j]
   const a=mix(start[0],end[0],blend),b=mix(start[1],end[1],blend),r=mix(start[2],end[2],blend)
   const shift=amount*(id-4.5)*(22+8*amount)
   const scale=1+(a+shift)*.00091*(1-.94*amount)
   return [mix(a+shift,j?hull[j-1][0]:-49,form)*side,mix(b+shift,hull[j][0],form)*side,mix(r*scale,hull[j][1],form),mat]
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
         if(mat==='rim'||mat==='glass')k=optic((u-b)/turn/r,t,yaw,spin,lens)
         else if(radius<r*.58)k=radius<r*.47?9:0
         else k=t>0?2:1
       }else k=barrel(mat,coord,t,r,width,dither,spin)
       if(mat==='green'&&dark&&form<=.45&&k>=9)k=17+Math.min(3,k-9)
       if(wire>0){
         const hollow=front&&radius<r*.61
         const seam=front?abs(radius-r*.64)<edge:abs(s-b)<edge||abs(v)%9<edge*.5&&width>8
         const dissolve=.76*random+.24*px/W
         if(wire>dissolve){
           if(line||seam)k=dark?(mat==='green'?14:13):(mat==='green'?11:9)
           else if(hollow||random<.63)continue
           else k=dark?10:5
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
     if(edge||rim&&wire<.22)dot(4*n,edge||(!dark&&form<=.45)?0:5)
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

// Resize the rings and shift the coating while the sections are separated.
// Keep this clock frozen during a flight so the same lens returns.
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const viewer=document.querySelector('#viewer')
const period=10000,interval=1000/24
let elapsed=0,last=null,raf=0,visible=false,flying=false
function lensState(){
 const index=floor(elapsed/period),t=elapsed/period-index
 const from=lenses[index],to=lenses[(index+1)%lenses.length]
 const spread=ease(clamp((t-.27)/.24))*ease(clamp((.79-t)/.24))
 const blend=ease(clamp((t-.43)/.20))
 return {from,to,spread,blend,lens:blend<.5?from:to,spin:t*Math.PI*2}
}
function paint(){
 if(flying)return
 const state=lensState()
 if(view.dataset.lens!==state.lens.name){
   view.dataset.lens=state.lens.name
   label()
 }
 render(state,state.spread,state.spin)
}
function tick(now){
 const dt=now-last
 if(dt>=interval){
   elapsed=(elapsed+dt)%(period*lenses.length)
   last=now
   paint()
 }
 raf=requestAnimationFrame(tick)
}
function label(){
 view.setAttribute('aria-label',flying?'Double-click to end alien abduction':view.dataset.lens+' lens. Double-click to turn the lens into a spacecraft')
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
 label()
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
   const state=lensState()
   // Fan the groups apart before the long axis tips upright.
   const open=state.spread*(1-form)+.38*sin(form*Math.PI)
   // Three complete turns bring the rings back to the original angle.
   render(state,min(1,open),state.spin+6*Math.PI*time/11.4,form)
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
