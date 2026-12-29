// E30 M3, facing left. Draw once on the same integer pixel grid as the skyline.
// The suspension and the two wheel hubs move independently of the paintwork.
function createM3(road){
 const canvas=road.querySelector('canvas'),ctx=canvas.getContext('2d')
 const body=document.createElement('canvas')
 body.width=canvas.width;body.height=canvas.height
 const brush=body.getContext('2d')
 const {abs,round,min,max,sin,cos,PI}=Math
 const ink='#080715',rubber='#151324',trim='#35314c',chrome='#b7c2de',white='#fffce3'
 const deep='#1d103c',shade='#321953',mid='#4b237b',paint='#6939a0',edge='#9660d7',shine='#cba1f8'
 const glass='#0a172e',sky='#154363',glint='#46acc0',amber='#ff9d36'
 function rect(x,y,w,h,color){brush.fillStyle=color;brush.fillRect(x,y,w,h)}
 function line(x,y,u,v,color){
   const count=max(abs(x-u),abs(y-v),1)
   for(let i=0;i<=count;i++)rect(round(x+(u-x)*i/count),round(y+(v-y)*i/count),1,1,color)
 }
 // Integer scanlines keep the windows and fender flares sharp even at 1x.
 function poly(color,...vertices){
   for(let y=0;y<55;y++){
     const xs=[]
     for(let i=0;i<vertices.length;i+=2){
       const x=vertices[i],a=vertices[i+1],u=vertices[(i+2)%vertices.length],b=vertices[(i+3)%vertices.length]
       if(y<min(a,b)||y>=max(a,b))continue
       xs.push(round(x+(u-x)*(y-a)/(b-a)))
     }
     xs.sort((a,b)=>a-b)
     for(let i=0;i<xs.length;i+=2)rect(xs[i],y,xs[i+1]-xs[i],1,color)
   }
 }
 // Trunk spoiler with a raised blade and two uprights.
 rect(144,13,6,8,ink);rect(157,12,5,8,ink)
 rect(141,10,25,5,ink);rect(142,11,23,2,paint);rect(142,11,23,1,shine)
 rect(146,14,2,5,mid);rect(159,14,2,4,edge)
 // Outer silhouette, wheel on the far side, roof and C pillar.
 rect(25,41,14,9,ink);rect(27,50,10,2,rubber)
 poly(ink,18,26,26,23,53,17,73,3,82,1,117,2,123,4,142,17,163,17,166,21,166,36,168,37,166,45,152,48,50,50,18,48,16,38,18,36)
 poly(mid,20,26,56,18,75,4,82,2,117,3,123,6,142,18,162,18,165,21,164,40,51,43)
 poly(paint,55,18,76,4,82,2,116,3,121,5,93,6,77,21)
 line(74,4,82,2,shine);line(82,2,117,3,shine);line(118,3,141,18,edge)
 poly(ink,55,18,75,5,94,5,78,22)
 poly(sky,58,18,76,6,91,6,76,20)
 poly(glass,60,17,74,10,85,10,75,19)
 poly(glint,65,15,76,6,79,6,68,15)
 line(91,6,76,19,glint);line(58,17,74,18,trim)
 rect(74,7,7,2,ink)
 // Side glass, B pillar, small reverse kink at the back edge.
 poly(ink,78,22,96,5,118,5,137,18,135,21)
 poly(glass,83,20,97,7,109,7,110,20)
 poly(glass,113,7,117,7,132,18,129,19,113,19)
 poly(sky,83,20,97,7,109,7,109,9,98,9,88,20)
 poly(sky,114,8,117,8,130,18,126,18)
 poly(sky,97,19,106,10,108,10,108,16,104,16,101,19)
 line(98,7,117,7,glint);line(97,7,85,18,glint);line(113,19,128,19,sky)
 line(120,6,136,17,paint);line(124,8,140,18,edge)
 // Long flat hood and a continuous, pin-sharp shoulder line.
 poly(paint,19,26,54,18,80,21,55,28)
 poly(mid,25,25,56,19,73,21,47,26)
 line(21,25,53,18,shine);line(33,25,57,20,edge);line(48,26,72,21,edge)
 line(19,26,51,27,shine)
 poly(mid,51,28,79,22,164,19,165,39,154,45,52,47)
 poly(paint,52,28,78,22,163,19,162,23,79,26,52,32)
 line(51,28,79,22,shine);line(79,22,162,19,edge)
 poly(shade,54,33,163,28,165,42,155,46,51,48)
 line(53,36,164,32,ink);line(54,37,165,33,rubber);line(58,38,165,34,paint)
 poly(deep,51,43,165,39,164,44,150,46,51,49)
 line(53,47,164,43,paint);line(77,46,129,44,edge)
 line(78,26,78,44,deep);line(113,22,114,39,deep);line(114,39,111,43,deep)
 rect(105,26,6,2,ink);rect(106,26,4,1,chrome)
 rect(74,19,10,4,ink);rect(75,19,8,2,edge);rect(75,20,8,2,mid);rect(82,21,2,4,deep)
 rect(159,22,6,8,ink);rect(160,23,5,3,'#ef314c');rect(160,26,5,2,amber)
 rect(158,37,8,3,ink);rect(159,37,7,1,edge)
 // Wide arches and the contrasting skirts.
 for(const x of [66,141]){
   poly(paint,x-15,39,x-11,30,x-8,28,x+9,28,x+15,38,x+14,44,x-15,46)
   poly(shade,x-13,39,x-9,31,x+8,31,x+14,38,x+13,46,x-14,46)
   line(x-13,35,x-8,29,edge);line(x-8,29,x+8,29,shine);line(x+8,29,x+13,35,edge)
   poly(ink,x-12,47,x-12,40,x-9,34,x-5,32,x+5,32,x+10,35,x+12,41,x+12,47)
 }
 rect(82,31,4,2,amber)
 // Twin grilles, quad lamps, roundel, period Motorsport stripes and chin splitter.
 rect(18,27,34,11,ink);rect(19,28,32,1,trim)
 for(const x of [20,26,39,45]){
   rect(x,30,5,4,chrome);rect(x+1,29,3,6,chrome);rect(x+1,30,3,4,white)
   rect(x,31,5,2,'#fffacc');rect(x+1,31,3,2,'#ffffff')
 }
 rect(32,29,6,6,chrome);rect(33,30,1,4,ink);rect(35,30,2,4,ink)
 rect(34,26,3,2,white);rect(35,26,1,2,sky)
 rect(40,35,2,1,glint);rect(42,35,2,1,'#424be6');rect(44,35,2,1,'#ed2d53')
 rect(17,37,36,4,paint);rect(18,37,34,1,edge);rect(17,39,36,2,rubber)
 rect(19,39,5,2,amber);rect(46,39,5,2,amber)
 rect(19,41,33,6,mid);rect(25,42,20,4,ink);rect(26,43,18,1,trim)
 rect(20,43,4,2,white);rect(46,43,4,2,white);rect(19,47,34,1,edge)
 rect(18,48,35,2,ink)
 function wheel(x,a){
   const y=44
   for(let j=-10;j<=10;j++){
     for(let i=-10;i<=10;i++){
       const r=Math.hypot(i,j)
       if(r>10.5)continue
       ctx.fillStyle=r>9.6?ink:r>7.8?rubber:r>6.5?(j<3?white:chrome):r>5.5?trim:r<2?chrome:ink
       ctx.fillRect(x+i,y+j,1,1)
     }
   }
   for(let j=0;j<10;j++){
     const angle=a+j*PI/5
     ctx.fillStyle=j%2?'#dfd4ca':'#a29bb1'
     for(let d=2;d<=6;d++)ctx.fillRect(x+round(cos(angle)*d),y+round(sin(angle)*d),1,1)
   }
   ctx.fillStyle=sky;ctx.fillRect(x,y,1,1)
 }
 let last
 function render(distance,dip){
   const angle=round(distance/10*24)/24
   if(last===angle+':'+dip)return
   last=angle+':'+dip
   ctx.clearRect(0,0,168,55)
   ctx.fillStyle='#040312bf';ctx.fillRect(19,51,144,3)
   ctx.fillStyle='#fff9a852'
   for(let i=0;i<15;i++){
     const spread=Math.floor(i/3)
     ctx.fillRect(16-i,31-spread,1,2+2*spread)
   }
   ctx.drawImage(body,0,dip)
   wheel(66,angle);wheel(141,angle)
 }
 let width,car,sign,stop,travel
 function measure(cell){
   width=innerWidth
   // On a phone, use the open side of the stage opposite the empty chair.
   sign=width<760?-1:1
   car=round(min(cell*2.16,width*.49-cell*(sign<0?.27:1.43)))
   stop=round(width*.5+cell*(sign<0?.37:.33)-car*.085)
   travel=width-stop
   canvas.style.width=car+'px'
 }
 function drive(time,reduced){
   road.hidden=!reduced&&time<2.45
   if(road.hidden)return
   const progress=reduced?1:min(1,(time-2.45)/2.66)
   const left=travel*(1-progress)**1.8
   const x=stop+round(left)
   const dip=reduced?0:time>5.02&&time<5.17?2:time>5.17&&time<5.28?-1:0
   canvas.style.transform='translateX('+(sign<0?width-x-car:x)+'px) scaleX('+sign+')'
   render(left*168/car,dip)
 }
 return {measure,drive,hide:()=>{road.hidden=true}}
}
