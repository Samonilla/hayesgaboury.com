// Five taps on the chair. Each beat is a function of elapsed time, including
// the debris, so the reduced-motion version can show a sequence of stills.
;(()=>{
const {min,max,abs,sin,cos,floor,round,sqrt,PI}=Math,turn=2*PI
const clamp=x=>min(1,max(0,x))
const ink='#04101b',deep='#10273c',teal='#175767',blue='#359caa',ice='#92d6e0',
 mint='#62ffcb',paper='#fff8db',gold='#ffce59',orange='#f4783d',red='#ed465c'
// Five-bit rows let the fan lift individual letters, screws and all.
const font={
 A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],
 D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],
 G:[15,16,16,23,17,17,15],H:[17,17,17,31,17,17,17],I:[31,4,4,4,4,4,31],
 J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],
 M:[17,27,21,21,17,17,17],N:[17,25,25,21,19,19,17],O:[14,17,17,17,17,17,14],
 P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],
 S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],
 V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,21,10],X:[17,17,10,4,10,17,17],
 Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],
 0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,2,4,8,31],
 3:[30,1,1,14,1,1,30],4:[2,6,10,18,31,2,2],5:[31,16,16,30,1,1,30],
 6:[14,16,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],
 9:[14,17,17,15,1,1,14],'.':[0,0,0,0,0,6,6],':':[0,6,6,0,6,6,0],
 '!':[4,4,4,4,4,0,4],'%':[25,25,2,4,8,19,19],'>':[0,16,8,4,8,16,0]
}
function diagnostic(canvas,hayes){
 const ctx=canvas.getContext('2d',{alpha:false})
 let w,h,cx,left,right,top,base,bar,scale,headline,wide
 function measure(){
   const x=canvas.clientWidth,y=canvas.clientHeight
   const unit=min(x/212,y/254,max(x/416,y/348))
   w=canvas.width=round(x/unit)
   h=canvas.height=round(y/unit)
   ctx.imageSmoothingEnabled=false
   cx=round(w/2)
   left=max(14,cx-180)
   right=2*cx-left
   top=max(28,round((h-276)/2))
   bar=h-top-16
   base=min(bar-14,round((bar+top+148)/2))
   wide=right-left>=300
   scale=wide?2:1
   headline=wide?3:2
 }
 measure()
 function rect(x,y,a,b,color){
   ctx.fillStyle=color
   ctx.fillRect(round(x),round(y),round(a),round(b))
 }
 function dot(x,y,r,color){
   for(let j=-r;j<=r;j++){
     const a=round(sqrt(r*r-j*j))
     rect(x-a,y+j,2*a+1,1,color)
   }
 }
 function line(x,y,u,v,d,color){
   const n=max(1,round(max(abs(x-u),abs(y-v))))
   for(let i=0;i<=n;i++)rect(x+(u-x)*i/n-d/2,y+(v-y)*i/n-d/2,d,d,color)
 }
 function place(x,y,a=0,sx=1,sy=sx){
   ctx.save()
   ctx.translate(round(x),round(y))
   if(a)ctx.rotate(a)
   if(sx!==1||sy!==1)ctx.scale(sx,sy)
 }
 function star(x,y,r,color){
   for(let j=-r;j<=r;j++){
     const d=round((r-abs(j))**3/(r*r*.68))
     rect(x-d,y+j,2*d+1,1,color)
   }
 }
 function text(word,x,y,color=paper,size=1,wind=0,bold=0){
   for(const char of word){
     const glyph=font[char]
     if(glyph){
       const seed=x*79+y*17
       const gust=max(0,wind-.32*x/w-.2*sin(seed)**2)
       const dx=gust?gust*gust*1.85*w:0
       if(x+dx<w+30){
         const dy=gust?gust*(sin(seed+gust*8)*46-21):0
         place(x+dx,y+dy,gust*9*sin(seed))
         for(let j=0;j<7;j++){
           const bits=glyph[j]
           for(let i=0;i<5;i++)if(bits&(16>>i))rect(i*size,j*size,size+bold,size,color)
         }
         ctx.restore()
       }
     }
     x+=size*6
   }
 }
 function headers(t){
   const wind=t-8.02
   const span=right-left,x=left+headline*12,y=top+headline*7+9
   const blow=clamp((wind-.1)*1.9)
   if(blow<1){
     place(left+w*blow*blow,top-10*blow,-blow*4,headline/2)
     rect(0,2,19,12,mint);rect(6,0,7,2,mint);rect(1,3,17,9,teal)
     rect(1,3,17,3,paper);rect(14,4,3,1,orange)
     dot(9,8,5,mint);dot(9,8,4,ink);dot(9,8,2,blue);rect(8,6,2,2,paper)
     ctx.restore()
   }
   text('HAYES BIOS',x+1,top+2,teal,headline,wind,1)
   text('HAYES',x,top,paper,headline,wind,1)
   text('BIOS',x+36*headline,top,mint,headline,wind,1)
   text('V5.0',right-23*scale,top+7*(headline-scale),ice,scale,wind)
   const rule=clamp(1-max(0,wind-.12)*1.8)
   rect(right-span*rule,y,span*rule,1,blue)
   rect(right-span*rule,y+3,span*rule,1,teal)
   function row(i,start,key,val,result){
     if(t<start)return
     const pos=y+13+i*(wide?21:17)
     const pulse=!i&&t<1.72&&floor((t-start)*4)%2===0
     const chunk=(key+': '+val).slice(0,floor((t-start)*36)+1)
     const end=left+scale*6*(2+chunk.length)
     const stop=right-result.length*scale*6
     text('>',left,pos,mint,scale,wind)
     text(chunk,left+12*scale,pos,pulse?gold:paper,scale,wind)
     if(pulse)rect(left+12*scale,pos+scale*8,(chunk.length*6-1)*scale,1,gold)
     if(result){
       for(let u=end+5;u<stop-6;u+=6)if(wind<u/w*.47)rect(u,pos+scale*5,2,1,blue)
       text(result,stop,pos,i===2?gold:mint,scale,wind)
     }else if(floor(t*4)%2)rect(end+1,pos,4*scale,7*scale,mint)
   }
   row(0,.45,'RAM','2 GB',t>2.34?'2 GOOD BOYS':'')
   row(1,3.61,'GPU','1',t>4.36?'1 TINY HAYES':'')
   row(2,6.86,'FANS','2',t>7.08?floor(9999*clamp((t-7.1)/1.05)**2)+' RPM':'')
 }

 // The muzzle leads the charge. The feet cycle independently of the spring
 // in the fleece so each hoof pushes off and tucks under on the way up.
 function ram(t,side){
   const run=clamp((t-1)/1.16),bounce=clamp((t-2.31)/1.28)
   const impact=clamp((t-2.16)/.21)
   const squash=sin(PI*impact)
   const travel=cx*(1-run)*(1-.4*sin(PI*run))
   const back=(cx+14)*bounce**1.3
   const x=cx-side*(travel+back+36-7*squash)
   const gait=turn*(t*4.1+side*.08)
   const y=base-5*abs(sin(gait))*(1-impact)-30*sin(PI*bounce)-3*squash
   for(let i=0;i<8;i++){
     const p=(t*2.7+i/8)%1
     dot(x-side*(14+p*44),base-4-p*(i%3+1)*4,1+round(3*(1-p)),i%2?teal:blue)
   }
   rect(x-26,base+2,53,2,teal)
   place(x,y,.37*sin(bounce*PI)*side,side*(1-squash*.18),1+squash*.12)
   for(const i of [-1,1])for(const j of [-1,1]){
     const angle=gait+i*1.3+j
     const knee=11*i+5*cos(angle)
     const hoof=11*i+9*cos(angle+.3),height=-3-6*max(0,sin(angle))
     line(11*i,-15,knee,-8,5,ink);line(knee,-8,hoof,height,4,ink)
     line(11*i,-15,knee,-8,3,'#89564b');line(knee,-8,hoof,height,2,'#d99868')
     rect(hoof-2,height,6,3,ink);rect(hoof-2,height,4,1,ice)
   }
   const wool=[[-19,-20,6],[-14,-26,7],[-6,-29,8],[3,-28,8],[11,-24,8],
     [13,-17,7],[6,-14,7],[-2,-14,7],[-10,-15,7],[-22,-27,4]]
   for(const [a,b,c] of wool)dot(a,b,c+1,ink)
   for(const [a,b,c] of wool)dot(a,b,c,'#a49aa9')
   for(const [a,b,c] of wool)dot(a,b-1,c-1,'#ead6b8')
   for(const [a,b,c] of wool)dot(a,b-3,c-2,paper)
   rect(-15,-25,26,12,paper)
   // One gigabyte per ram. Keep the lettering legible on the flipped sprite.
   place(0,0,0,side,1)
   text('1 GB',side>0?-15:-8,-23,deep)
   ctx.restore()
   line(12,-25,18,-13,5,side>0?red:blue);dot(15,-15,2,gold)
   // Black face, fierce eyebrow and a spiralling, ridged horn.
   dot(22,-23,10,ink);dot(28,-19,7,ink)
   dot(23,-23,9,'#594052');dot(28,-19,6,'#8b5e54')
   rect(24,-26,8,5,paper);rect(29,-25,2,4,ink)
   line(23,-28,31,-25,2,ink)
   rect(31,-19,3,2,ink);rect(26,-16,6,1,ink)
   dot(13,-25,5,ink);dot(12,-26,3,'#d78c68')
   for(const [size,color] of [[9,ink],[7,'#af5e35'],[5,gold],[2,paper]]){
     for(let i=0;i<69;i++){
       const a=-.15-i*.112,r=11-i*.135
       const d=max(1,size-floor(i*.044))
       rect(22+r*cos(a)-d/2,-31+r*sin(a)-d/2-(color===paper?1:0),d,d,color)
     }
   }
   ctx.restore()
 }
 function memory(t){
   if(t<1||t>3.64)return
   ram(t,1);ram(t,-1)
   const hit=clamp((t-2.16)/.79)
   if(hit>0&&hit<1){
     if(hit<.35)star(cx,base-26,round(20*(1-hit*2)),gold)
     for(let i=0;i<19;i++){
       const a=i*2.4,d=hit*(40+i%5*15)
       const x=cx+cos(a)*d,y=base-30+sin(a)*d*.63+33*hit*hit
       if(i%3===0)star(x,y,round(5-4*hit),i%2?gold:mint)
       else rect(x,y,3,3,i%2?orange:paper)
     }
     text('BONK!',cx-28,base-63-12*sin(PI*hit),orange,2,0,1)
     text('BONK!',cx-29,base-65-12*sin(PI*hit),gold,2,0,1)
   }
 }

 function head(x,y){
   if(hayes.naturalWidth)ctx.drawImage(hayes,44,34,48,42,round(x)-16,round(y)-14,32,28)
   else{
     dot(x,y,10,'#edb7a1');dot(x,y-7,8,teal);rect(x-10,y-6,25,4,mint)
     rect(x-2,y,2,2,ink);rect(x+5,y,2,2,ink);rect(x,y+6,5,1,ink)
   }
 }
 // Each completed frame of the little Berkeley sunset comes off the easel
 // as a sheet of paper. Four brush strokes reveal the next frame.
 function painting(frame,progress){
   rect(-2,-2,44,32,paper)
   const swept=progress*4,col=floor(swept),f=swept-col
   ctx.save()
   ctx.beginPath()
   ctx.rect(0,0,col*10,28)
   ctx.rect(col*10,col%2?28-round(f*28):0,10,round(f*28))
   ctx.clip()
   const sky=['#77c9db','#fcad7b','#e88177','#ac5681','#443264','#26244c']
   rect(0,0,40,28,sky[frame])
   rect(0,12,40,7,sky[max(0,frame-1)])
   dot(9,5+frame*3,5,frame>3?paper:gold)
   rect(5,9,12,1,'#ffe6b7');rect(3,11,7,1,'#ffe6b7')
   for(let x=0;x<40;x++)rect(x,15+2*sin(.31*x),1,6,'#704264')
   rect(0,19,40,9,'#455882')
   for(let j=0;j<3;j++)rect(6+j,19+j*2,9-2*j,1,gold)
   // Campanile and the tops of the eucalyptus trees.
   rect(26,8,6,20,'#533448');rect(26,8,4,19,'#ffdfa5')
   for(let i=0;i<5;i++)rect(28-floor(i/2),3+i,2+2*floor(i/2),1,teal)
   for(const x of [26,28,30])rect(x,9,1,3,ink)
   rect(25,12,8,1,ink);dot(28,15,1,ink)
   for(let i=0;i<12;i++)dot(3*i,26+2*sin(i),3,deep)
   rect(0,26,40,2,deep)
   for(const x of [2,36,39])dot(x,x===36?20:23,3,teal)
   ctx.restore()
 }
 function artist(t){
   if(t<3.96||t>8.86)return
   const arrival=clamp((t-3.96)/.32)
   const fly=clamp((t-7.85)/.82)
   const film=min(5,clamp((t-4.25)/3.62)**1.44*5.2)
   const frame=floor(film),phase=film-frame
   const p=frame===5?1:min(1,phase/.88)
   const col=min(3,floor(p*4))
   const tip=col*10+5,ty=round(-54+26*(1-cos(turn*2*p))/2)
   const x=round(-28+tip*.49),bob=round(sin(PI*p*8))
   const drop=round(54*(1-arrival)**2-7*sin(PI*arrival))
   const lift=w*fly*fly
   place(cx+lift,base+drop-54*fly,fly*.78)
   for(let n=0;n<frame;n++){
     const u=n===frame-1?clamp(phase*3.7+fly):1
     place(0+62*u,-55+29*u-24*sin(u*PI)-38*fly,(n%2-.5)*u-.6*sin(PI*u)+fly*4,1-.31*u)
     painting(n,1)
     ctx.restore()
   }
   // Wooden easel with three legs and a sliding stop.
   for(const dx of [-1,1]){
     line(20,-65,20+dx*23,-2,5,ink)
     line(20,-65,20+dx*23,-2,3,'#cb7643')
   }
   rect(18,-35,4,35,'#7c442d')
   rect(-6,-26,52,4,'#aa5633');rect(-6,-26,52,1,gold)
   place(0,-55)
   painting(frame,p)
   ctx.restore()
   // Feet, waistcoat and sleeve, then the palette on the near forearm.
   for(const i of [-1,1]){
     const step=round(2*i*sin(4*PI*p))
     line(x+i*4-step,-16,x+i*7-step,-4,6,ink)
     line(x+i*4-step,-16,x+i*7-step,-4,4,'#48415c')
     rect(x+i*7-step-3,-5,10,4,ink);rect(x+i*7-step-3,-2,11,2,paper)
   }
   rect(x-11,-33+bob,21,19,ink);rect(x-10,-32+bob,19,16,'#a65924')
   rect(x-6,-32+bob,14,14,'#e8b17a');rect(x-3,-23+bob,8,3,'#aa5633')
   head(x+1,-45+bob)
   const hand=x+(tip-x)*.46,hy=-26+(ty+26)*.48
   for(const [color,d] of [[ink,8],['#b96c2c',5]]){
     line(x+5,-29+bob,x+11,-20+bob,d,color)
     line(x+11,-20+bob,hand,hy,d,color)
   }
   line(hand-4,hy+3,tip,ty,3,ink)
   line(hand-4,hy+3,tip,ty,1,orange)
   dot(hand,hy,3,'#f3b398')
   line(tip-5,ty+1,tip,ty,4,'#814231')
   rect(tip-2,ty-2,5,5,[blue,orange,red,gold][col])
   dot(x-9,-21,5,ink);dot(x-9,-21,4,'#cb7130')
   dot(x-7,-21,3,'#f3b398')
   place(x-9,-20,-.18,1,.57)
   dot(0,0,10,'#deb175');dot(-5,0,2,red);dot(0,-4,2,mint);dot(5,0,2,blue);dot(0,4,2,gold)
   ctx.restore()
   if(frame>=2){
     const sweat=(t*4)%1
     rect(x-17-7*sweat,-41-11*sin(PI*sweat),2,4,ice)
     if(t>7.55)text('!',x-22,-66,gold,2,0,1)
   }
   ctx.restore()
 }
 function fans(t){
   if(t<6.92||t>9.72)return
   const rate=clamp((t-6.92)/1.36)
   const slide=clamp((t-6.92)/.51),exit=clamp((t-9.06)/.65)
   const x=left+20-(left+44)*(1-slide)**2+w*exit*exit
   const power=clamp((t-7.49)/.85)
   for(let i=0;i<32*power;i++){
     const f=(t*(.92+i%5*.21)+i*.29)%1
     const v=base-6-((i*37)%68)-f*f*(i%7)*34
     const u=x+16+f*w
     rect(u,v,7+17*(i%4),1,i%3?teal:ice)
   }
   for(const i of [0,1]){
     place(x,base-18-i*37-exit*(54+80*i),-7*exit)
     rect(-18,-18,37,37,ink)
     rect(-17,-17,35,35,ice)
     rect(-16,-16,33,33,teal)
     for(const u of [-14,14])for(const v of [-14,14])rect(u-1,v-1,3,3,deep)
     dot(0,0,15,ink)
     const angle=3*(t-6.92)**2+i
     for(let j=0;j<6;j++){
       const a=j*turn/6+angle
       line(3*cos(a),3*sin(a),10*cos(a+.4),10*sin(a+.4),5,blue)
       line(10*cos(a+.4),10*sin(a+.4),12*cos(a+.07),12*sin(a+.07),4,mint)
       rect(12*cos(a+.07),12*sin(a+.07),2,2,paper)
     }
     dot(0,0,5,deep);dot(0,0,3,rate>.9?gold:ice)
     ctx.restore()
   }
 }

 // The fill becomes a car chassis. Both ends of its empty case shatter
 // along their original pixel positions as the suspension pops out.
 function progress(t){
   const pct=t>=10.58?101:t>=10.21?100:min(99,floor(t*10.9))
   const half=round((cx-left)*.61),start=cx-half,end=cx+half
   const zoom=clamp((t-8.95)/.83)
   const y=round(bar-(bar-h*.54)*zoom*zoom*(3-2*zoom))
   const excess=clamp((t-10.58)/.39)
   const blow=clamp((t-10.97)/.74)
   const wheels=clamp((t-10.97)/.31),driver=clamp((t-11.08)/.36)
   const go=clamp((t-11.81)/.84)
   const rev=clamp((t-11.39)/.49)
   const travel=round(w*go**1.8-13*sin(PI*rev))
   if(t<9.45)text('BOOT',left,bar+8-scale*3.5,ice,scale,t-8.02)
   if(go<1){
     if(t<10.97){
       rect(start-4,y-4,2*half+8,24,blue)
       rect(start-2,y-2,2*half+4,20,ink)
       for(let i=0;i<2*half;i+=6)rect(start+i,y,4,16,deep)
       const size=scale+round(zoom)+(pct===101?1:0)
       const label=pct+'%'
       const x=right-label.length*6*scale
       text(label,x+(cx-label.length*3*size-x)*zoom,y+8-size*3.5-35*zoom,pct===101?gold:paper,size,0,1)
     }else if(blow<1){
       for(const side of [-1,1])for(let i=-half;i<=half;i+=4){
         const x=cx+i+blow*(.72*i+26*cos(i))
         const v=y+8+side*(11+blow*(28+24*sin(i)))+70*blow*blow
         rect(x,v,4-2*blow,2,i%3?blue:paper)
       }
       for(let i=0;i<14;i++){
         const a=turn*i/14
         star(end+48*blow*cos(a),y+8+40*blow*sin(a),round(6-5*blow),i%2?gold:paper)
       }
     }
     place(cx+travel,y+8+round(rev*sin(t*67))*(1-go),-.13*sin(PI*go))
     if(wheels){
       for(const side of [-1,1]){
         const u=side*round(half*.68),v=round(17*wheels)
         dot(u,v,13,teal);dot(u,v,12,ink);dot(u,v,8,ice);dot(u,v,6,deep)
         for(let i=0;i<5;i++){
           const a=i*turn/5+t*rev*8
           line(u,v,u+7*cos(a),v+7*sin(a),2,paper)
         }
         dot(u,v,3,gold)
       }
       if(driver){
         place(half*.34,-driver*25,0,driver)
         line(-11,2,-31,2+4*sin(t*31),4,red);rect(-10,6,22,13,'#b05a21')
         head(0,0)
         line(7,13,17,9,5,orange);dot(17,9,3,'#ffb69a')
         line(19,6,23,16,3,ice)
         ctx.restore()
       }
       rect(half-7,-11,8,11,ice);rect(-half,-14,5,12,orange);rect(-half-4,-15,19,4,gold)
     }
     const width=round(min(1,pct/100)*half*2+excess*7)
     rect(-half,-8,width,16,'#18ac87')
     rect(-half,-8,width,12,pct===101?gold:mint)
     rect(-half,-8,width,2,paper)
     if(!wheels){
       for(let i=5;i<width;i+=6)rect(-half+i,-8,1,16,deep)
     }else{
       text('101%',-11,-4,deep)
       rect(-half,-5,6,7,red);rect(half,-5,7,8,paper)
       rect(half-5,5,15,3,ice);rect(-half-5,5,16,3,ice)
     }
     ctx.restore()
   }
   if(rev){
     for(let i=0;i<42;i++){
       const age=(t-11.4-i*.026)
       if(age<0||age>.7)continue
       const u=start+w*clamp((t-age-11.82)/.84)**1.8-104*age
       const v=y+30-31*age*(1+sin(i*17))
       const r=round((1-age/.7)*(6+i%8))
       dot(u,v,r,i%2?blue:teal)
       dot(u-1,v-2,max(0,r-3),i%3?ice:blue)
     }
   }
   if(t>12.41){
     const size=wide?3:2
     text('HARD DRIVE',cx-30*size,h/2-10*size,ice,size,0,1)
     text('VERY FAST.',cx-30*size,h/2+size,gold,size,0,1)
   }
 }
 function draw(t){
   rect(0,0,w,h,ink)
   const power=min(clamp(t/.28),clamp((13.88-t)/.32))
   if(power<1){
     const span=round(w*min(1,power*2)),lines=max(1,h*max(0,power*2-1))
     rect(cx-span/2,(h-lines)/2,span,lines,lines===1?mint:deep)
     return
   }
   if(t<9.58)headers(t)
   memory(t)
   artist(t)
   fans(t)
   progress(t)
 }
 return {draw,measure}
}

window.runHayesBios=()=>{
 if(document.getElementById('hayes-bios'))return
 const panel=document.createElement('dialog'),canvas=document.createElement('canvas')
 const skip=document.createElement('button'),hayes=new Image()
 hayes.src=document.querySelector('link[rel="preload"][href*="assets/hayes.png"]')?.href||'assets/hayes.png'
 panel.id='hayes-bios'
 panel.setAttribute('aria-label','Hayes BIOS')
 canvas.setAttribute('role','img')
 canvas.setAttribute('aria-label','Two one-gigabyte rams butt heads. Tiny Hayes paints each frame by hand. Fans blow the letters away. At 101 percent the progress bar sprouts wheels and drives off.')
 skip.innerHTML='<kbd aria-hidden="true">Esc</kbd> Skip'
 skip.setAttribute('aria-label','Skip Hayes BIOS')
 panel.append(canvas,skip)
 document.body.append(panel)
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const events=new AbortController(),options={signal:events.signal}
 let frame,last=0,elapsed=0,previous=-1
 function finish(){
   if(!panel.isConnected)return
   events.abort()
   cancelAnimationFrame(frame)
   if(panel.open)panel.close()
   panel.remove()
   document.dispatchEvent(new Event('biosend'))
 }
 if(!panel.showModal){finish();return}
 panel.showModal()
 const screen=diagnostic(canvas,hayes)
 function tick(now){
   elapsed+=last?min((now-last)/1000,.12):0
   last=now
   if(elapsed>=(reduce.matches?8.5:13.88))return finish()
   const t=reduce.matches?[2.42,5.86,8.46,10.84,11.65,13][floor(elapsed*6/8.5)]:floor(elapsed*40)/40
   if(previous!==t)screen.draw(t)
   previous=t
   frame=requestAnimationFrame(tick)
 }
 skip.onclick=finish
 panel.addEventListener('cancel',finish,options)
 panel.addEventListener('close',finish,options)
 window.addEventListener('pagehide',finish,options)
 window.addEventListener('resize',()=>{
   screen.measure()
   previous=-1
 },options)
 document.addEventListener('visibilitychange',()=>{
   cancelAnimationFrame(frame)
   last=0
   if(!document.hidden)frame=requestAnimationFrame(tick)
 },options)
 tick(performance.now())
}
})()
