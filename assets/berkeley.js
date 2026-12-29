// A low-resolution view across Berkeley. Draw at the pixel grid, without blurring the tiles.
;(()=>{
const stage=document.querySelector('.stage'), canvas=stage.querySelector('.landscape')
const bayLabel=canvas.getAttribute('aria-label')
const walker=stage.querySelector('.walker'),person=walker.querySelector('.photographer')
const tower=stage.querySelector('.campanile'),bells=stage.querySelector('.bells')
const lateLine=walker.querySelector('.late')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const {min,max,abs,floor,round,sin,cos,sqrt}=Math
function draw(target=canvas){
 const storm=target!==canvas,scene=target.getContext('2d')
 const mode=document.documentElement.dataset.mode,night=storm||mode==='dark'
 const paris=document.documentElement.dataset.show==='jamais'
 if(!storm)canvas.setAttribute('aria-label',paris?'The Eiffel Tower at sunset above the bay in pixel art':bayLabel)
 const rect=canvas.getBoundingClientRect()
 const mobile=rect.width<=760
 const unit=mode==='wiki'?min(1.55,max(1.12,rect.width/520)):mobile?2:max(2.3,min(3.25,rect.width/490))
 const w=target.width=ceil(rect.width/unit),h=target.height=ceil(rect.height/unit)
 function ceil(n){return Math.ceil(n)}
 const track=stage.querySelector('.street').getBoundingClientRect()
 const floorY=round((track.bottom-rect.top)/rect.height*h)
 let seed=621
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const palette=night?[
  '#05070b','#071423','#092139','#071b32','#062b49','#003c64','#075582','#0c6992',
  '#04566e','#07344a','#02192b','#006a7a','#00405a','#012b3d','#03151a','#010407',
  '#fff7cd','#2099a8','#096577','#023d55','#034994','#032733','#005948','#00aba1','#60f5df','#ff922b'
 ]:[
  '#f8f7f2','#f0efe8','#fffefa','#d3d9d3','#c2cec5','#abbeb1','#91ab9b','#819d8d',
  '#98aa95','#809681','#557566','#8C886B','#746b52','#554d38','#342005','#1E1702',
  '#fff6d9','#dfd9b7','#bbb9a1','#87836d','#88b687','#477353','#047C58','#46a87e','#aece8f','#fff3bb'
 ]
 if(mode==='wiki'&&!storm)palette.splice(0,3,'#fff','#f1f4f6','#fafbfc')
 if(paris)palette.splice(0,26,
   '#e4c5df','#e7a8bd','#ffe7cc','#ee8a77','#fa9a65','#bb6379','#a95170','#854065',
   '#a45468','#733e61','#473454','#9c5271','#733e60','#412743','#281c38','#26132c',
   '#ffefab','#f69753','#ae5460','#834163','#cc7068','#302348','#56345b','#814561','#ec8170','#ffcb67'
 )
 function block(x,y,width,height,k){
   scene.fillStyle=palette[k]
   scene.fillRect(round(x),round(y),round(width),round(height))
 }
 function point(x,y,k){block(x,y,1,1,k)}
 function line(x0,y0,x1,y1,k){
   const n=max(abs(x1-x0),abs(y1-y0),1)
   for(let i=0;i<=n;i++)point(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,k)
 }
 function cloud(x,y,size){
   const lobes=[[0,1,15,4],[-10,1,6,3],[11,0,7,4],[-3,-3,7,6],[4,-2,6,5]]
   for(let i=-20;i<20;i++){
     let top=1
     for(const [ox,oy,a,b] of lobes){
       const t=1-((i-ox)/a)**2
       if(t>0)top=min(top,oy-b*sqrt(t))
     }
     if(top>=1)continue
     const xx=x+round(i*size),yy=y+round(top*size)
     block(xx,yy,Math.ceil(size),y-yy+1,night?2:1)
     block(xx,yy,Math.ceil(size),1+round((y-yy)*.58),night?1:2)
   }
   block(x-23*size,y+2,20*size,1,night?2:1)
   block(x+6*size,y+3,18*size,1,night?2:1)
 }
 const horizon=floorY-(mobile?29:24),sunX=round(w*(mobile?.15:.145))
 if(paris){
   // A stepped sunset with ordered two-tone transitions between color bands.
   const ramp=palette.push('#e4c5df','#e8bfda','#efb8cd','#f9b0bb','#ffa5a7',
     '#ff9b8d','#ff9473','#ff9f5d','#ffb35d','#ffcc78')-10
   for(let y=0;y<horizon;y++){
     const t=min(9,9*y/horizon),k=floor(t)
     block(0,y,w,1,ramp+k)
     if(k<9&&t-k>.84)for(let x=y%2;x<w;x+=2)point(x,y,ramp+k+1)
   }
   const r=mobile?14:16,sy=horizon-(mobile?19:10)
   for(let j=-r;j<=r;j++){
     const dx=round(sqrt(r*r-j*j))
     if(j>2&&j%4===0)continue
     block(sunX-dx,sy+j,2*dx+1,1,j<0?16:25)
   }
   for(const [dx,dy,n] of [[-25,-4,15],[11,-8,18],[-37,-2,17],[6,2,20],[23,0,14]]){
     block(sunX+dx,sy+dy,n,1,dy<0?2:4)
   }
 }
 if(storm){
   const shades=['#090e26','#121c38','#202e4e','#2e425c','#455774','#687994']
   for(let j=0;j<horizon;j++){
     scene.fillStyle=shades[floor(j/horizon*shades.length)]
     scene.fillRect(0,j,w,1)
   }
 }else if(night&&!paris){
   for(let i=0;i<w*h/495;i++){
     const x=floor(random()*w),y=floor(random()*(floorY-20))
     if(x>w*.04&&x<w*.54&&y>10&&y<floorY-45)continue
     point(x,y,random()>.72?16:6)
     if(random()>.93){block(x-1,y,3,1,17);block(x,y-1,1,3,17);point(x,y,24)}
   }
 }
 // High clouds and gulls over the bay.
 cloud(-4,round(h*.14),1.19)
 cloud(round(w*.50),round(h*.31),mobile?.62:1.2)
 cloud(w-2,round(h*.24),mobile?.88:1.55)
 if(!mobile){cloud(round(w*.33),floorY-59,.9);cloud(round(w*.675),floorY-43,1.42)}
 if(!night){
   const bird=(x,y)=>{block(x-3,y,2,1,12);point(x-1,y+1,12);point(x,y+2,12);point(x+1,y+1,12);block(x+2,y,2,1,12)}
   bird(round(w*.489),h*.14)
   bird(round(w*.517),h*.105)
   if(!mobile)bird(round(w*.534),h*.17)
 }
 function ridge(top,color){
   let n=0
   for(let i=0;i<w;i++){
     if(i%3===0)n=random()*2
     const j=round(top(i/w)+n)
     block(i,j,1,floorY-j,color)
     if(i%2===1)point(i,j+2,color+1)
     if(random()<.73)point(i,j+5,color+1)
     block(i,j+6+random()*3,1,6,color+1)
   }
 }
 ridge(q=>horizon-9-sin(q*19)*4+sin(q*52)*2-(paris?5:24)*q**6-13*(1-q)**28,3)
 ridge(q=>horizon-4-sin(q*15+2)*4+sin(q*38)*2-(paris?3:20)*q**5-10*(1-q)**23,5)
 // Bay, with alternating horizontal glints.
 block(0,horizon,w,floorY-horizon,night?8:4)
 for(let i=0;i<w/2;i++)block(random()*w,horizon+random()*14,2+random()*8,1,night?(i%5?9:6):(i%5?5:2))
 if(paris)for(let i=0;i<13;i++)block(sunX-11+i%5*3,horizon+i,17-i,1,i%3?17:16)
 // Distant buildings and two bridge pylons.
 for(let i=0;i<w;){
   const hh=floor(2+random()*6+(i>w*.6?random()*6:0)),ww=round(2+random()*6)
   block(i,horizon-hh,ww,hh,7);block(i,horizon-hh,2,hh,6)
   if(random()>.6)point(i+1,horizon-hh-1,7)
   if(night&&random()>.5)point(i+2,horizon-2,25)
   i+=ww+round(random()*2)
 }
 const px=mobile?round(.07*w):round(.077*w),span=mobile?round(.26*w):round(.134*w)
 const deck=horizon+5,pier=deck-(mobile?31:25)
 for(let x=0;x<px+span*1.86;x++){
   const v=(x-px)/span,t=v-floor(v)
   const y=round(pier+3+(deck-pier-6)*4*t*(1-t))
   point(x,y,10)
   if(x%4===0)block(x,y,1,deck-y,night?6:7)
 }
 block(0,deck,px+span*1.86,2,10)
 for(const i of [px,px+span]){
   block(i-1,pier,3,floorY-pier,10);block(i-1,pier,1,floorY-pier,8)
   block(i-2,pier+3,5,1,10)
   point(i,pier-1,night?25:10)
 }
 if(night||paris)for(let i=0;i<w*.3;i+=5)point(i,deck-1,25)
 // Facades of campus buildings stepped up the hillside.
 const towerX=round(w*(mobile?.851:.93))
 if(!storm)tower.hidden=paris
 function hall(x,y,width){
   block(x,y,width,25,19);block(x,y,width-5,25,18)
   block(x-1,y-2,width+2,3,12)
   block(x+2,y-4,width-4,2,11)
   block(x+4,y-5,width-8,2,11)
   for(let i=x+2;i<x+width-5;i+=4){
     block(i,y+3,2,4,night&&random()>.5?25:13)
     block(i,y+9,2,4,13)
   }
 }
 if(paris){
   hall(towerX-47,horizon-3,25);hall(towerX+21,horizon-6,24)
   eiffel(towerX,horizon-2)
 }else{
   hall(towerX-39,horizon-3,29);hall(towerX-11,horizon-9,22);hall(towerX+12,horizon-12,34)
   campanile()
 }
 function eiffel(x,base){
   const top=base-(mobile?79:94),height=base-top
   const y=t=>top+round(t*height)
   // Tapered riveted girders, cross braces and the arch under the first deck.
   const tiers=[[.12,1,1],[.36,3,2],[.49,5,3],[.61,8,5],[.72,11,7],[.81,14,9],[.90,17,11],[1,22,15]]
   for(const side of [-1,1]){
     const X=a=>x+side*a
     for(let i=1;i<tiers.length;i++){
       const [t,a,b]=tiers[i-1],[u,c,d]=tiers[i],start=y(t),end=y(u)
       line(X(a),start,X(c),end,14)
       line(X(a-1),start,X(c-1),end,side<0?12:13)
       line(X(b),start,X(d),end,14)
       line(X(a),start,X(d),end,13)
       line(X(b),start,X(c),end,13)
       if(side<0)line(X(a+1),start,X(c+1),end,25)
       if(i>3)line(X(c),end,X(d),end,15)
     }
     for(let i=0;i<=15;i++){
       const yy=base-round(sqrt(225-i*i))
       block(X(i),yy,1,2,14)
       if(i%2===0)line(X(i),y(.81),X(i),yy,13)
     }
     block(X(19)-4,base-2,9,3,14)
   }
   for(let i=0;i<6;i++){
     const a=y(.26+i*.06),b=y(.32+i*.06),r=1+floor(i*.6)
     line(x-r,a,x+r,b,13);line(x+r,a,x-r,b,13)
   }
   for(const [level,span] of [[.12,3],[.61,10],[.80,16]]){
     const py=y(level)
     block(x-span,py-2,span*2+1,4,14)
     block(x-span-1,py-2,span*2+3,1,13)
     for(let i=1;i<2*span;i+=3)point(x-span+i,py-1,16)
     block(x-span,py+1,span*2+1,1,12)
   }
   block(x-1,top+5,3,y(.12)-top-7,14)
   block(x,top-1,1,7,14);point(x,top-2,16)
   for(const [i,color] of ['#2b4593','#fff9e8','#e63642'].entries()){
     scene.fillStyle=color
     scene.fillRect(x+1+i*3,top+(i===2?1:0),3,5)
   }
 }
 function campanile(){
 // Sather Tower. The green roof and four open arches sit above the clock.
 const cap=mode==='wiki'?max(2,floorY-114):floorY-(mobile?96:94),tx=towerX
 if(!storm){
   // The roof, belfry and clock stay clickable as the skyline resizes.
   const height=(mode==='wiki'?42:52)*rect.height/h
   tower.style.left=rect.left-track.left+(tx+.5)*rect.width/w+'px'
   tower.style.top=rect.top-track.top+cap*rect.height/h+height/2+'px'
   tower.style.width=18*rect.width/w+'px'
   tower.style.height=height+'px'
 }
 block(tx,cap,1,7,13)
 for(let j=0;j<14;j++){
   const dx=floor((j+1)/2.4)
   block(tx-dx,cap+4+j,dx*2+1,1,21)
   block(tx-dx,cap+4+j,dx+1,1,22)
   point(tx-dx,cap+4+j,23)
 }
 const roof=cap+18
 block(tx-6,roof,13,horizon-roof,19)
 block(tx-5,roof,9,horizon-roof,17);block(tx-5,roof,1,horizon-roof,16)
 block(tx+4,roof,2,horizon-roof,18)
 for(let i=-6;i<6;i+=3){block(tx+i,roof-2,1,3,18);point(tx+i,roof-3,16)}
 block(tx-7,roof,15,1,12)
 block(tx-6,roof+1,13,1,16)
 for(const k of [-4,-1,2,5]){
   block(tx+k,roof+4,k===5?1:2,6,13);point(tx+k,roof+3,19)
 }
 block(tx-7,roof+10,15,1,16);block(tx-7,roof+11,15,1,12)
 for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
   const d=Math.hypot(i,j)
   if(d<4)point(tx-1+i,roof+17+j,d>2.8?13:night?25:16)
 }
 block(tx-1,roof+15,1,3,13);block(tx-1,roof+17,3,1,13)
 block(tx-6,roof+22,13,1,19)
 for(let i=roof+25;i<horizon;i+=6)block(tx-1,i,1,3,19)
 }
 // Trees have individually shaded clusters and a dithered lower edge.
 function leaves(x,y,r,light,mid,deep){
   for(let i=-r;i<=r;i++){
     const dy=round(sqrt(r*r-i*i))+floor(random()*2)
     block(x+i,y-dy,1,dy*2+1,deep)
     block(x+i,y-dy,1,dy+floor(random()*2),mid)
     block(x+i,y-dy,1,min(3,floor(random()*3)),light)
     if(i%2===0)point(x+i,y-1,deep)
   }
 }
 function pine(x,y,height){
   block(x-1,y-height+4,3,height,14)
   for(let i=1;i<height-2;i++){
     const size=floor(i*.20+2*sin(i*1.08))
     block(x-size,y-height+i,2*size+1,1,21)
     block(x-size,y-height+i,size+1,1,22)
     if(i%2)point(x-size,y-height+i,23)
   }
 }
 for(let i=0;i<w;i+=6){
   const q=i/w
   const peak=round(8+5*sin(q*29)**2+7*q+5*cos(q*22)+random()*2)
   block(i,floorY-peak,7,peak,10)
   leaves(i,floorY-peak,6,8,9,10)
 }
 // 2483 Hearst, just below the tower. Leave the storefront partly behind
 // the treeline, with the whole sign clear of the chair on small screens.
 function newsroom(x,y){
   // Align the hit area with the same pixels as the office in every layout.
   if(!storm){
     const door=stage.querySelector('.press-door')
     door.style.left=rect.left-track.left+(x+23)*rect.width/w+'px'
     door.style.top=rect.top-track.top+(y+12)*rect.height/h+'px'
     door.style.width=46*rect.width/w+'px'
     door.style.height=25*rect.height/h+'px'
     door.hidden=false
   }
   const tile=night?['#2b4c59','#8e5142','#bd6b47']:['#87624d','#ac7759','#c89874']
   const paint=(dx,dy,a,b,k)=>block(x+dx,y+dy,a,b,k)
   const clay=(dx,dy,a,k)=>{
     scene.fillStyle=tile[k]
     scene.fillRect(x+dx,y+dy,a,1)
   }
   // Brick parapets, paired awnings, and three arches below the gable.
   paint(7,1,13,5,18);paint(8,2,10,2,19)
   paint(24,0,15,6,18);paint(25,0,12,4,17)
   paint(0,5,46,20,18);paint(1,5,43,20,17)
   for(const [u,v,width] of [[0,2,4],[5,3,13],[25,4,18],[43,2,3]]){
     paint(u,v,width,4,18);paint(u+1,v,width-2,5,17)
     clay(u,v,width,0)
     for(let j=u;j<u+width;j+=2)clay(j,v-1,1,2)
   }
   for(let i=0;i<5;i++){
     const step=3-floor(i/2)
     paint(17+i,step,10-i*2,5,17)
     clay(17+i,step,10-i*2,1)
   }
   for(const i of [19,21,23])paint(i,4,1,3,19)
   for(const [a,b] of [[2,20],[23,44]]){
     paint(a,9,b-a,14,13)
     for(let i=a+1;i<b-1;i+=3){
       paint(i,11,2,7,night?9:10)
       if(night&&i%2===0)paint(i,11,2,3,25)
     }
     clay(a,7,b-a,0);clay(a-1,8,b-a+2,1);clay(a-1,9,b-a+2,2)
     for(let i=a+2;i<b;i+=4)clay(i,8,1,0)
   }
   paint(23,11,4,10,13);paint(24,12,2,6,10)
   paint(38,15,3,5,18);paint(38,15,3,1,16)
   // White DC pen-nib monogram behind the left window.
   scene.fillStyle=night?'#317fb3':'#478fc0'
   scene.fillRect(x+4,y+10,14,8)
   const mark=['#####...####','.#####.##..#','.###.###....','.##..###....','.#..##.##..#','#..##...####']
   scene.fillStyle='#f5fbff'
   mark.forEach((row,j)=>[...row].forEach((val,i)=>{
     if(val==='#')scene.fillRect(x+5+i,y+11+j,1,1)
   }))
   leaves(x-2,y+21,6,8,9,10)
   leaves(x+12,y+24,5,8,9,10)
   leaves(x+34,y+23,5,8,9,10)
   leaves(x+45,y+19,7,8,9,10)
 }
 newsroom(min(towerX-65,w-(mode==='wiki'?138:mobile?100:116)),floorY-(mobile?44:40))
 for(let i=0;i<10;i++)pine(round(i%2?w-random()*w*.14:random()*w*.06),floorY,round(18+random()*15))
 pine(w-4,floorY,48);pine(w-15,floorY,36);pine(1,floorY,38)
 for(let i=0;i<w;i+=5){
   const f=i/w
   const ht=floor(4+5*sin(f*27)**4+random()*4+11*(1-f)**8+13*f**12)
   block(i,floorY-ht,5,ht,21)
   leaves(i,floorY-ht,5,23,22,21)
 }
 // Low hedge and a tiled retaining wall. Its top coincides with the sprite's feet.
 for(let i=0;i<w;i++){
   const n=floor(random()*4)
   block(i,floorY-n-1,1,n+1,21)
   point(i,floorY-n-1,random()>.5?23:24)
   if(random()>.95)point(i,floorY-n-2,25)
 }
 block(0,floorY,w,h-floorY,14)
 block(0,floorY+1,w,1,24)
 block(0,floorY+2,w,2,22)
 for(let i=0;i<w;i+=2){
   if(random()>.45)block(i,floorY+3,2,1,21)
   if(random()>.82)point(i,floorY+2,23)
 }
 for(let y=floorY+5;y<h-1;y+=5){
   for(let i=y%2?0:-6;i<w;i+=13){
     const hh=min(4,h-1-y)
     block(i,y,12,hh,12);block(i,y,12,1,11)
     block(i+11,y,1,hh,13);block(i,y,1,hh,19)
     if(hh>2)block(i+2+random()*4,y+2,3,1,13)
   }
 }
}
// Each row in the atlas is a pose. Keep time only while the stage is visible.
const track=stage.querySelector('.street'),chair=track.querySelector('.chair')
const dialog=document.querySelector('#viewer')
const show=createPerformance(walker)
const encounter=createEncounters(stage,draw,tapLens)
let suited=false
let song=show.song
let phase,elapsed=0,last=0,timer=0,paused=false,visible=true
const tapGap=350
let taps=0,tapTimer,lastLensTap=-Infinity,playing=false
let entry,middle,seat,turns,cell
// Durations in milliseconds and frame numbers in chair.png. A negative
// index uses the seated camera pose from the walking sheet.
const lounge=[
 [1200,-1],
 // Unfold the Daily Cal and turn the page.
 [150,0],[1250,1],[800,2],[140,3],[130,4],[1350,1],[160,0],[600,-1],
 // Alternate feet, then settle.
 [140,5],[140,6],[180,7],[140,6],[140,5],[180,-1],[160,8],[180,9],[160,8],[600,-1],
 // Check the phone and scroll.
 [180,10],[900,11],[210,12],[450,11],[300,13],[600,11],[210,12],[580,11],[180,10],[850,-1],
 // Nod off, breathe and wake up.
 [700,14],[700,15],[760,16],[800,17],[630,14],[690,15],[750,16],[820,17],[450,14]
]
const idlePeriod=lounge.reduce((total,[ms])=>total+ms,0)
let idleDelay=0
function loungeFrame(){
 let time=elapsed%idlePeriod
 for(const [ms,frame] of lounge){
   if(time<ms){idleDelay=ms-time;return frame}
   time-=ms
 }
 return -1
}
const timing={walk:2650,raise:190,aim:245,snap:155,lower:310,speech:2500,leave:2150,sit:185}
const sequence=[...Object.keys(timing),'seated']
timing.flight=11400
function measure(){
 const bounds=track.getBoundingClientRect()
 cell=person.offsetWidth||chair.offsetWidth
 show.measure(cell)
 const margin=document.documentElement.dataset.mode==='wiki'?0:bounds.left
 entry=-margin-cell/2
 middle=bounds.width/2
 seat=bounds.width+margin-cell*.62
 turns=max(3,round((seat-entry)/(1.38*cell)))
 timing.cartwheel=min(5900,turns*640)
 timing.chase=encounter.measure({entry,middle,seat,cell})
 chair.style.left=round(seat)+'px'
}
function pose(){
 const t=min(1,elapsed/(timing[phase]||1))
 let x=middle,frame=11
 switch(phase){
   case 'walk':x=entry+(middle-entry)*t;frame=floor(t*40)%8;break
   case 'raise':frame=8;break
   case 'aim':frame=9;break
   case 'snap':frame=10;break
   case 'lower':frame=t<.58?9:8;break
   case 'leave':x=middle+(seat-middle)*t;frame=floor(t*32)%8;break
   case 'sit':x=seat;frame=12;break
   case 'seated':{
     x=seat
     const idle=suited||reduce.matches?-1:loungeFrame()
     frame=suited?27:idle<0?13:idle
     person.classList.toggle('special',suited)
     person.classList.toggle('lounging',idle>=0)
     break
   }
   case 'late':{
     const seconds=max(0,bells.currentTime-12)
     const jump=reduce.matches?1:min(1,seconds/.65)
     const run=reduce.matches?0:max(0,(seconds-3.3)/1.7)
     const landing=seat-cell*.82*jump
     x=landing+(entry-landing)*run
     const lift=round(cell*1.45*jump*(1-jump))
     walker.style.bottom=lift+'px'
     lateLine.hidden=seconds<.17||seconds>=3.3
     person.classList.toggle('lounging',!run)
     person.classList.toggle('special',!!run)
     frame=run?18+floor(run*32)%8:jump<1?18:19
     break
   }
   case 'chase':case 'flight':[x,frame]=encounter.pose(phase,elapsed,reduce.matches);break
   case 'rap':[x,frame]=show.pose(reduce.matches,seat,middle);break
   case 'cartwheel':x=seat+(entry-seat)*t;frame=15+floor(t*turns*16)%16;break
   case 'gone':return
 }
 walker.style.left=round(x)+'px'
 person.style.setProperty('--frame',frame)
}
// Prepare the shutter before the flash. Do not play late if audio is blocked.
let audio,clip
if(window.AudioContext && location.protocol!=='file:'){
 try{
   audio=new AudioContext()
   fetch('assets/shutter.wav').then(r=>r.arrayBuffer()).then(b=>audio.decodeAudioData(b))
    .then(buffer=>{clip=buffer}).catch(()=>{})
 }catch{}
}
function unlock(){
 if(audio?.state==='suspended')audio.resume().catch(()=>{})
}
function clickShutter(){
 if(!audio||!clip){new Audio('assets/shutter.wav').play().catch(()=>{});return}
 if(audio.state!=='running')return
 const sound=audio.createBufferSource()
 sound.buffer=clip
 sound.connect(audio.destination)
 sound.start()
}
document.addEventListener('pointerdown',unlock,{once:true,passive:true})
document.addEventListener('keydown',unlock,{once:true})
// The seated button is the playback gesture. Share the animation's pause state
// so that leaving the page, opening a gallery or finishing the exit stops audio.
const cheer=new Audio()
cheer.preload='none'
cheer.src='assets/cartwheel.mp3'
let cheering=false
function syncCheer(running){
 const play=running&&phase==='cartwheel'
 if(cheering===play)return
 cheering=play
 if(play){
   cheer.currentTime=elapsed/1000
   cheer.play().catch(()=>{})
 }else{
   cheer.pause()
   if(phase!=='cartwheel')cheer.currentTime=0
 }
}
// The clock is the recording itself. Buffering and pauses must also hold
// the jump and dialogue. Let the remaining bells ring after Hayes exits.
let ringing=false
function endBells(){
 ringing=false
 tower.setAttribute('aria-pressed','false')
 bells.pause()
 bells.currentTime=0
}
function cancelBells(){
 endBells()
 if(phase==='late')start('seated')
}
tower.onclick=()=>{
 if(ringing)return cancelBells()
 clearTimeout(tapTimer)
 taps=0
 lastLensTap=-Infinity
 if(paused||reduce.matches||['gone','chase','cartwheel','flight','rap'].includes(phase))start('seated')
 ringing=true
 tower.setAttribute('aria-pressed','true')
 tick()
}
bells.addEventListener('ended',cancelBells)
bells.addEventListener('error',cancelBells)
function label(){
 const action=phase==='seated'?'Start the Oski chase or double-click for cartwheels':phase==='rap'?(paused?'Resume song':'Pause song'):
   phase==='flight'||phase==='chase'||phase==='late'?(paused?'Resume animation':'Pause animation'):
   reduce.matches?'Sit in the lounge chair':
   paused?'Resume animation':'Pause animation'
 person.setAttribute('aria-label',person.title=action)
 chair.setAttribute('aria-label',chair.title=phase==='rap'?'Stop song and sit down':'Replay Hayes’s walk')
 stage.classList.toggle('paused',paused)
}
function setPhase(next){
 clearTimeout(tapTimer)
 taps=0
 if(phase==='rap'){playing=false;show.reset()}
 if(phase==='chase'||phase==='flight')encounter.reset()
 if(next!=='seated')suited=false
 person.classList.remove('special','lounging')
 walker.style.bottom=''
 lateLine.hidden=true
 phase=walker.dataset.phase=next
 if(next!=='cartwheel')syncCheer(false)
 walker.hidden=phase==='gone'
 chair.hidden=!['cartwheel','gone','rap','late'].includes(phase)
 chair.disabled=phase!=='gone'&&phase!=='rap'
 if(phase==='snap')clickShutter()
 if(phase==='gone'&&document.activeElement===person)chair.focus({preventScroll:true})
 label()
 pose()
}
function tick(){
 clearTimeout(timer)
 const inView=!paused&&!document.hidden&&!dialog.open&&visible&&!document.documentElement.matches('.opening,.gravity-on,.bios-on')
 if(ringing){
   if(!inView)bells.pause()
   else if(bells.paused&&!bells.ended)bells.play().catch(error=>{
     if(error.name!=='AbortError')cancelBells()
   })
   if(inView&&bells.currentTime>=12&&phase==='seated')setPhase('late')
   if(phase==='late'){
     if(!inView)return
     if(bells.currentTime>=17){setPhase('gone');return}
     pose()
     timer=setTimeout(tick,32)
     return
   }
 }
 if(phase==='seated'){
   if(!inView){last=0;return}
   const now=performance.now()
   elapsed=(elapsed+(last?now-last:0))%idlePeriod
   last=now
   pose()
   const delay=reduce.matches||suited?Infinity:idleDelay
   const cue=ringing?max(16,(12-bells.currentTime)*1000):Infinity
   const next=min(delay,cue)
   if(Number.isFinite(next))timer=setTimeout(tick,next)
   return
 }
 if(phase==='rap'){
   // A stalled audio stream holds its exact pose and lyric.
   if(playing!==inView){
     playing=inView
     if(!playing)song.pause()
     else song.play().catch(error=>{
       if(!playing||error.name==='AbortError')return
       if(error.name==='NotAllowedError'){paused=true;label();tick()}
       else start('seated')
     })
   }
   pose()
   if(playing)timer=setTimeout(tick,32)
   return
 }
 const special=phase==='flight'||phase==='chase'
 const running=inView&&(special||!reduce.matches)&&!!timing[phase]
 if(phase==='flight')encounter.sound(running,elapsed)
 syncCheer(running)
 if(!running){last=0;return}
 const now=performance.now()
 elapsed+=last?min(110,now-last):0
 last=now
 if(phase==='flight')elapsed=encounter.clock(elapsed)
 if(elapsed>=timing[phase]){
   elapsed-=timing[phase]
   if(phase==='flight'){suited=true;setPhase('seated')}
   else setPhase(phase==='cartwheel'||phase==='chase'?'gone':sequence[sequence.indexOf(phase)+1])
 }else pose()
 if(phase==='seated'){last=0;return tick()}
 if(timing[phase])timer=setTimeout(tick,special||phase==='cartwheel'?32:40)
 else last=0
}
function start(next){
 if(ringing)endBells()
 elapsed=last=0
 paused=false
 setPhase(next)
 tick()
}
// Keep the seat still while the visitor is tapping. Prime the delayed
// actions during a real gesture so they can play sound on touch devices.
function perform(french){
 song=show.select(french)
 start('rap')
}
function tapLens(){
 // Count clicks ourselves so a double tap also works on touchscreens.
 clearTimeout(tapTimer)
 taps=0
 const now=performance.now()
 if(now-lastLensTap>tapGap){lastLensTap=now;return}
 lastLensTap=-Infinity
 if(phase==='flight'){start('seated');return}
 encounter.depart(phase==='gone'?entry:parseFloat(walker.style.left),phase==='seated'&&suited)
 start('flight')
}
function tapSeat(){
 clearTimeout(tapTimer)
 taps++
 if(taps===5){
   taps=0
   if(ringing)endBells()
   stopPreview()
   document.documentElement.classList.add('bios-on')
   window.runHayesBios()
   return
 }
 if(taps>=3||taps===2&&!reduce.matches){
   const sound=taps===2?cheer:walker.querySelectorAll('audio')[taps-3]
   sound.play().catch(()=>{})
   sound.pause()
   sound.currentTime=0
 }
 tapTimer=setTimeout(()=>{
   if(taps>=3)perform(taps===4)
   else if(taps===2)start(reduce.matches?'gone':'cartwheel')
   else start('chase')
 },tapGap)
}
document.addEventListener('biosend',()=>document.documentElement.classList.remove('bios-on'))
for(const track of walker.querySelectorAll('audio')){
 track.addEventListener('ended',()=>{if(phase==='rap'&&track===song)start(reduce.matches?'seated':'leave')})
}
window.addEventListener('pagehide',()=>{
 if(ringing)cancelBells()
 lastLensTap=-Infinity
 clearTimeout(tapTimer)
 taps=0
 if(['rap','chase','flight'].includes(phase))start('seated')
})
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&ringing&&!dialog.open)cancelBells()
 if(event.key==='Escape'&&['rap','chase','flight'].includes(phase)&&!dialog.open)start('seated')
})
person.disabled=false
person.onclick=()=>{
 lastLensTap=-Infinity
 if(phase==='seated')tapSeat()
 else if(reduce.matches&&!['rap','chase','flight','late'].includes(phase))start('seated')
 else{paused=!paused;label();tick()}
}
const restart=()=>start(reduce.matches?'speech':'walk')
chair.onclick=()=>{
 const keyboard=chair.matches(':focus-visible')
 if(phase==='rap')start('seated')
 else restart()
 if(keyboard)person.focus({preventScroll:true})
}
reduce.addEventListener('change',()=>phase==='rap'?tick():restart())
document.addEventListener('visibilitychange',tick)
new MutationObserver(tick).observe(dialog,{attributes:true,attributeFilter:['open']})
new MutationObserver(tick).observe(document.documentElement,{attributes:true,attributeFilter:['class']})
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;tick()}).observe(stage)
function paint(){draw();measure();pose()}
new ResizeObserver(paint).observe(stage)
new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['data-mode','data-show']})
document.fonts.ready.then(paint)
measure()
restart()
paint()
})()

