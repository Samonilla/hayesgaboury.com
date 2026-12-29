// These short scenes share the street's clock, camera position and pause state.
function createEncounters(stage,draw,launch){
 const {sin,cos,round,min,max,floor,PI}=Math
 const street=stage.querySelector('.street'),chair=street.querySelector('.chair')
 const person=street.querySelector('.photographer'),oski=street.querySelector('.oski')
 const sky=stage.querySelector('.landscape'),weather=stage.querySelector('.weather')
 const cue=stage.querySelector('.abduction'),model=stage.querySelector('.model')
 const lens=createLens(launch)
 const ctx=weather.getContext('2d'),backdrop=document.createElement('canvas')
 const clamp=t=>min(1,max(0,t))
 const mix=(a,b,t)=>a+(b-a)*t
 const ease=(t,a,b)=>{const q=clamp((t-a)/(b-a));return q*q*(3-2*q)}
 let entry,seat,cell,run,origin,wasSuited,measured,ready=false,audible=false
 function measure(layout){
   ;({entry,seat,cell}=layout)
   run=min(2200,max(1080,(seat-entry)*175/cell))
   const strip=street.getBoundingClientRect(),field=sky.getBoundingClientRect()
   const camera=model.getBoundingClientRect()
   measured={
     floor:strip.bottom-field.top, offset:strip.left-field.left,
     lensX:camera.left+camera.width/2-strip.left,lensY:strip.bottom-camera.top-camera.height/2,
     width:camera.width,sx:field.width,sy:field.height,
     wiki:document.documentElement.dataset.mode==='wiki'
   }
   ready=false
   return run*2+640+390
 }
 const depart=(x,suited)=>{origin=(x-entry)/(seat-entry);wasSuited=suited}
 function sound(on,elapsed){
   if(on===audible)return
   audible=on
   if(!on){cue.pause();return}
   if(elapsed&&cue.readyState)cue.currentTime=elapsed/1000
   cue.play().catch(()=>{}) // Blocked audio must not strand the spacecraft.
 }
 function clock(elapsed){
   if(cue.paused||cue.error||!cue.currentTime)return elapsed
   // If downloading the first bytes took a while, catch up instead of
   // making the lens jump back to the start of the transformation.
   if(elapsed-cue.currentTime*1000>300&&cue.readyState>=2)cue.currentTime=elapsed/1000
   return cue.currentTime*1000
 }
 function character(x,frame,special=true,flip=true,lift=0,scale=1){
   person.classList.toggle('special',special)
   person.style.transform='translateY('+round(-lift)+'px) scale('+(flip?-scale:scale)+','+scale+')'
   return [x,frame]
 }
 function chase(time,still){
   // Contact is held for a few frames. The camera changes hands at the
   // same position before Oski turns around and sprints off the left edge.
   if(still)time=time<run+300?run+225:run+640+run*.62
   const reach=seat-cell*.39,stop=run+640,escape=stop+390
   const returning=time>=stop,grabbed=time>=run+210
   const stride=round(run/55/8)*8
   const step=returning?(time-stop)/run:time/run
   const position=returning?mix(reach,entry,clamp(step)):mix(entry,reach,clamp(step))
   oski.hidden=time>=stop+run
   oski.style.left=round(position)+'px'
   oski.classList.toggle('returning',returning)
   const frame=time<run?floor(step*stride)%8:returning?8+floor(step*stride)%8:grabbed?17:16
   oski.style.setProperty('--frame',frame)
   person.classList.toggle('surprise',grabbed&&time<escape)
   chair.hidden=time<escape
   if(time<escape)return character(seat,grabbed?26:13,grabbed)
   const t=clamp((time-escape)/run)
   return character(mix(seat,entry,t),18+floor(t*stride)%8)
 }

 // Use the same pixel grid and horizon as the daylight skyline. Redraw
 // buildings only on entry or resize, then scroll the cloud banks over them.
 function prepare(){
   draw(backdrop)
   weather.width=backdrop.width
   weather.height=backdrop.height
   ready=true
 }
 function storm(t,still,shipX,port,beam,amber){
   if(!ready)prepare()
   const {width:w,height:h}=weather
   const {floor:ground,sx,sy,offset}=measured
   const bottom=round(ground*h/sy)
   const px=x=>round((x+offset)*w/sx)
   const u=cell*w/sx
   ctx.drawImage(backdrop,0,0)
   function rect(x,y,a,b,ink){
     ctx.fillStyle=ink
     ctx.fillRect(round(x),round(y),a,b)
   }
   // Ragged edges, overlapping banks and slanting rain, all in whole pixels.
   for(let band=0;band<3;band++){
     const depth=[.25,.17,.095][band],q=t*(3+band*3)
     const ink=['#23324b','#152238','#0a1024'][band]
     for(let x=0;x<w;x+=2){
       const z=x+q+band*41
       const y=round(h*depth+5*sin(z*.054)+3*cos(z*.114)+sin(z*.37))
       rect(x,0,2,y,ink)
       if(band===0)rect(x,y,2,1,'#596989')
     }
   }
   if(!still){
     // Thin, localized forks without a full-screen flash.
     for(const [hit,anchor] of [[1.1,.53],[3.64,.91],[7.3,.10],[9.7,.56]]){
       const a=t-hit
       if(a<0||a>.45)continue
       ctx.globalAlpha=1-a/.45
       let x=w*anchor
       for(let y=round(h*.14);y<h*.58;y++){
         x+=y%11===0?4:y%3?-1:0
         rect(x-1,y,3,1,'#92b1fc66')
         rect(x,y,1,1,'#edfaff')
         if(y%19===0)for(let j=1;j<11;j++)rect(x+floor(j*.6),y+j,1,1,'#b2daff')
       }
       ctx.globalAlpha=1
     }
   }
   for(let i=0;i<w*h/370;i++){
     const x=((i*79-t*43)%w+w)%w,y=(i*119+t*(133+i%7*8))%bottom
     rect(x,y,1,2,'#accfee60')
     rect(x-1,y+2,1,2,'#accfee45')
   }
   if(beam<=0)return
   const left=px(shipX),right=px(seat),top=bottom-round(port*h/sy)
   const tint=amber?'255,212,116':'90,255,230'
   const light=alpha=>'rgba('+tint+','+alpha+')'
   ctx.globalAlpha=beam
   for(let y=top;y<=bottom;y++){
     const q=(y-top)/(bottom-top),x=mix(left,right,q),r=round(u*(.11+q*.34))
     rect(x-r,y,2*r,1,light(.30+.34*(1-q)))
     rect(x-r,y,2,1,light(.65));rect(x+r-2,y,2,1,light(.65))
     rect(x-r*.62,y,round(r*.39),1,light(.33))
     rect(x+r*.21,y,round(r*.5),1,light(.28))
   }
   for(let i=0;i<36;i++){
     const q=((i*.618+t*(amber?.68:-.66))%1+1)%1
     const x=mix(left,right,q)+cos(i*16)*u*(.07+q*.32),y=mix(top,bottom,q)
     rect(x,y,1,i%3?1:3,'#f8ffeb')
     if(i%3===0)rect(x-1,y+1,3,1,'#fff9ce')
   }
   rect(right-u*.48,bottom-1,round(u*.96),2,light(.9))
   ctx.globalAlpha=1
 }
 function flight(elapsed,still){
   let t=elapsed/1000
   if(still)t=t<3?2.8:t<6.5?5.35:t<8.8?8.2:9.2
   const {lensX,lensY,width,sx,wiki}=measured
   const dark=ease(t,.25,1.65)*(1-ease(t,9.95,11.3))
   const form=ease(t,.1,2.33)*(1-ease(t,9.85,11.34))
   const travel=ease(t,2.27,4.1)*(1-ease(t,9.12,10.42))
   const beam=ease(t,4.03,4.48)*(1-ease(t,6.23,6.57))+ease(t,7,7.33)*(1-ease(t,8.78,9.06))
   const span=cell*1.46
   const altitude=cell*(wiki?1.3:sx<=760?1.48:2.04)
   const x=mix(lensX,seat-.16*cell,travel)
   const y=mix(lensY,altitude,travel)+cell*(sin(travel*PI)*.23+.04*sin(t*4.3)*travel)
   const scale=mix(1,span/width,travel)
   const port=y-span*.211
   weather.hidden=false
   weather.style.opacity=dark
   stage.classList.toggle('stormy',dark>.53)
   storm(t,still,x,port,beam,t>6.8)
   lens.fly(form,t,x-lensX,lensY-y,scale)
   chair.hidden=true
   // A lens click also works before Hayes reaches the chair or after a chase.
   const walk=(1-origin)*2.12
   if(!still&&t<walk){
     chair.hidden=false
     return character(mix(entry,seat,origin+t/2.12),floor(t*16)%8,false,false)
   }
   if(t<4.65)return character(seat,wasSuited?27:13,wasSuited)
   if(t>=8.72)return character(seat,27)
   chair.hidden=false
   const returning=t>6.8
   const rise=returning?1-ease(t,7.22,8.72):ease(t,4.65,6.38)
   const lift=mix(.03*cell,port-cell*.5,rise)
   const shrink=1-ease(rise,.62,1)
   return character(mix(seat,x,rise), (returning||wasSuited?30:28)+floor(t*5)%2,true,true,lift,shrink)
 }
 function reset(){
   sound(false)
   if(cue.currentTime)cue.currentTime=0
   if(!weather.hidden)lens.restore()
   weather.hidden=oski.hidden=true
   person.style.transform=''
   person.classList.remove('special','surprise')
   stage.classList.remove('stormy')
   ready=false
 }
 return {measure,depart,sound,clock,reset,pose:(phase,t,still)=>phase==='flight'?flight(t,still):chase(t,still)}
}
