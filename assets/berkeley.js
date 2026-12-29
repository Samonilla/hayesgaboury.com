// A low-resolution view across Berkeley. Draw at the pixel grid, without blurring the tiles.
;(()=>{
const stage=document.querySelector('.stage'), canvas=stage.querySelector('.landscape')
const scene=canvas.getContext('2d')
const walker=stage.querySelector('.walker'),person=walker.querySelector('.photographer')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const {min,max,abs,floor,round,sin,cos,sqrt}=Math
function draw(){
 const night=document.documentElement.dataset.mode==='dark'
 const rect=canvas.getBoundingClientRect()
 const mobile=rect.width<=760,unit=mobile?2:max(2.3,min(3.25,rect.width/490))
 const w=canvas.width=ceil(rect.width/unit),h=canvas.height=ceil(rect.height/unit)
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
  '#e5e3e4','#eeeced','#fcfaf7','#d3d9d3','#c2cec5','#abbeb1','#91ab9b','#819d8d',
  '#98aa95','#809681','#557566','#8C886B','#746b52','#554d38','#342005','#1E1702',
  '#fff6d9','#dfd9b7','#bbb9a1','#87836d','#88b687','#477353','#047C58','#46a87e','#aece8f','#fff3bb'
 ]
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
 if(night){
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
 const horizon=floorY-(mobile?29:24)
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
 ridge(q=>horizon-9-sin(q*19)*4+sin(q*52)*2-24*q**6-13*(1-q)**28,3)
 ridge(q=>horizon-4-sin(q*15+2)*4+sin(q*38)*2-20*q**5-10*(1-q)**23,5)
 // Bay, with alternating horizontal glints.
 block(0,horizon,w,floorY-horizon,night?8:4)
 for(let i=0;i<w/2;i++)block(random()*w,horizon+random()*14,2+random()*8,1,night?(i%5?9:6):(i%5?5:2))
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
 if(night)for(let i=0;i<w*.3;i+=5)point(i,deck-1,25)
 // Facades of campus buildings stepped up the hillside.
 const towerX=round(w*(mobile?.851:.93))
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
 hall(towerX-39,horizon-3,29);hall(towerX-11,horizon-9,22);hall(towerX+12,horizon-12,34)
 // Sather Tower. The green roof and four open arches sit above the clock.
 const cap=floorY-(mobile?96:94),tx=towerX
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
 for(let i=0;i<10;i++)pine(round(i%2?w-random()*w*.14:random()*w*.06),floorY,round(18+random()*15))
 pine(w-4,floorY,48);pine(w-15,floorY,36);pine(1,floorY,38)
 for(let i=0;i<w;i+=5){
   const f=i/w
   const ht=floor(4+5*sin(f*27)**4+random()*4+11*(1-f)**8+13*f**12)
   block(i,floorY-ht,5,ht,21)
   leaves(i,floorY-ht,5,23,22,21)
 }
 // 2483 Hearst Avenue. Pale brick parapets, clay tiles, divided storefronts
 // and the three recessed arches over the split between the canvas awnings.
 function newsroom(scene,x,y){
   const paint=night?
    ['#052230','#13506c','#08606c','#1a8b94','#57c7c4','#632e21','#9f4522','#df742d','#061828','#053347','#ffd28c','#033953']:
    ['#584e40','#90836b','#c2b497','#e4d7b7','#faf1d5','#794233','#a65d41','#cf835b','#202b30','#354746','#ebd79a','#536464']
   const rect=(dx,dy,a,b,k)=>{
     scene.fillStyle=paint[k]
     scene.fillRect(x+dx,y+dy,a,b)
   }
   // The raised rear wall and the two tiled side roofs.
   rect(14,1,20,8,2);rect(16,1,18,6,3)
   rect(41,0,27,9,2);rect(42,0,24,8,3)
   rect(45,0,18,1,4)
   rect(17,4,13,3,9);rect(23,4,1,3,3)
   rect(0,8,82,30,1);rect(1,8,79,28,3)
   for(const [start,end] of [[0,6],[10,35],[46,77],[77,82]]){
     const top=start===0||start===77?3:start===10?5:7
     rect(start,top,end-start,8,2)
     rect(start+1,top,end-start-2,8,3)
     rect(start,top,end-start,1,5)
     for(let j=start;j<end;j+=2)rect(j,top-1,1,1,7)
   }
   for(let j=0;j<8;j++){
     const dy=5-floor(j/2)
     rect(30+j,dy,15-2*j,10,3)
     rect(30+j,dy,15-2*j,1,6)
   }
   for(const u of [32,36,40]){
     rect(u,7,3,5,2);rect(u+1,6,1,6,1);rect(u,7,1,5,1)
   }
   for(const [a,b] of [[4,35],[39,77]]){
     rect(a,15,b-a,22,8)
     for(let i=a+1;i<b-3;i+=5){
       rect(i,18,4,12,9)
       rect(i,19,1,9,11)
       rect(i,27,4,1,11)
       if(night&&i%3!==0)rect(i,19,4,3,10)
     }
     rect(a,31,b-a,1,1)
     rect(a,13,b-a,4,5)
     rect(a-1,14,b-a+2,2,6)
     rect(a-2,16,b-a+4,1,7)
     for(let i=a+3;i<b;i+=6)rect(i,13,1,3,7)
     rect(a-2,17,b-a+4,1,0)
   }
   rect(40,19,7,15,0);rect(41,20,5,11,9)
   rect(44,26,1,2,4);rect(36,20,2,2,0)
   rect(66,26,4,8,1);rect(66,26,4,1,4);rect(67,28,2,3,3)
   // A backlit DC sign with a pen nib cut into the D.
   rect(7,18,26,14,8)
   scene.fillStyle=night?'#328dd2':'#459ad2'
   scene.fillRect(x+8,y+18,24,13)
   const monogram=[
     '########......######',
     '.#########..###...##',
     '.#########.###.....#',
     '.#######.####.......',
     '.#####..#####.......',
     '.####...#####.......',
     '.###....#####.......',
     '.##....###.###.....#',
     '.#....###...###...##',
     '##...###......#####.'
   ]
   scene.fillStyle='#fff'
   monogram.forEach((row,j)=>[...row].forEach((val,i)=>{
     if(val==='#')scene.fillRect(x+10+i,y+20+j,1,1)
   }))
   scene.fillRect(x+15,y+26,1,1)
 }
 // Keep the sign between the central pose and the lounge chair on narrow screens.
 if(mobile){
   const office=document.createElement('canvas')
   office.width=82
   office.height=38
   newsroom(office.getContext('2d'),0,0)
   const scale=min(1,w/190),height=round(38*scale)
   scene.imageSmoothingEnabled=false
   scene.drawImage(office,max(round(w/2)+11,towerX-79),floorY-2-height,round(82*scale),height)
 }else newsroom(scene,towerX-96,floorY-38)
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
let phase,elapsed=0,last=0,timer=0,paused=false,visible=true
let entry,middle,seat,turns,cell
const timing={walk:2650,raise:190,aim:245,snap:155,lower:310,speech:4650,leave:2150,sit:185}
const sequence=[...Object.keys(timing),'seated']
function measure(){
 const bounds=track.getBoundingClientRect()
 cell=person.offsetWidth||chair.offsetWidth
 entry=-bounds.left-cell/2
 middle=bounds.width/2
 seat=bounds.width+bounds.left-cell*.62
 turns=max(3,round((seat-entry)/(1.38*cell)))
 timing.cartwheel=turns*640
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
   case 'seated':x=seat;frame=13;break
   case 'cartwheel':x=seat+(entry-seat)*t;frame=15+floor(t*turns*16)%16;break
   case 'gone':return
 }
 walker.style.left=round(x)+'px'
 person.style.setProperty('--frame',frame)
}
// A short, two-part shutter click. Never queue a delayed click on a locked browser.
let audio
function unlock(){
 if(!window.AudioContext)return
 try{
   audio??=new AudioContext()
   if(audio.state==='suspended')audio.resume().catch(()=>{})
 }catch{}
}
function clickShutter(){
 unlock()
 if(audio?.state!=='running')return
 const rate=audio.sampleRate,clip=audio.createBuffer(1,round(rate*.18),rate)
 const samples=clip.getChannelData(0)
 let prev=0
 for(let i=0;i<samples.length;i++){
   const t=i/rate,s=t-.079,noise=Math.random()*2-1
   const strike=(time,pitch)=>Math.exp(-time*63)*(.31*(noise-prev*.68)+.16*sin(time*pitch))
   samples[i]=strike(t,13720)+(s>0?.77*strike(s,7990):0)
   prev=noise
 }
 const sound=audio.createBufferSource()
 sound.buffer=clip
 sound.connect(audio.destination)
 sound.start()
}
document.addEventListener('pointerdown',unlock,{once:true,passive:true})
document.addEventListener('keydown',unlock,{once:true})
function label(){
 const action=phase==='seated'?'Do cartwheels':reduce.matches?'Sit in the lounge chair':
   paused?'Resume animation':'Pause animation'
 person.setAttribute('aria-label',person.title=action)
 stage.classList.toggle('paused',paused)
}
function setPhase(next){
 phase=walker.dataset.phase=next
 walker.hidden=phase==='gone'
 chair.hidden=phase!=='cartwheel'&&phase!=='gone'
 chair.disabled=phase!=='gone'
 if(phase==='snap')clickShutter()
 if(phase==='gone'&&document.activeElement===person)chair.focus({preventScroll:true})
 label()
 pose()
}
function tick(){
 clearTimeout(timer)
 if(paused||document.hidden||dialog.open||!visible||reduce.matches||!timing[phase]){last=0;return}
 const now=performance.now()
 elapsed+=last?min(110,now-last):0
 last=now
 if(elapsed>=timing[phase]){
   elapsed-=timing[phase]
   setPhase(phase==='cartwheel'?'gone':sequence[sequence.indexOf(phase)+1])
 }else pose()
 if(timing[phase])timer=setTimeout(tick,phase==='cartwheel'?32:40)
 else last=0
}
function start(next){
 elapsed=last=0
 paused=false
 setPhase(next)
 tick()
}
person.disabled=false
person.onclick=()=>{
 if(phase==='seated')start(reduce.matches?'gone':'cartwheel')
 else if(reduce.matches)start('seated')
 else{paused=!paused;label();tick()}
}
const restart=()=>start(reduce.matches?'speech':'walk')
chair.onclick=()=>{
 const keyboard=chair.matches(':focus-visible')
 restart()
 if(keyboard)person.focus({preventScroll:true})
}
reduce.addEventListener('change',restart)
document.addEventListener('visibilitychange',tick)
new MutationObserver(tick).observe(dialog,{attributes:true,attributeFilter:['open']})
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;tick()}).observe(stage)
function paint(){draw();measure();pose()}
new ResizeObserver(paint).observe(stage)
new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['data-mode']})
document.fonts.ready.then(paint)
measure()
restart()
paint()
})()
