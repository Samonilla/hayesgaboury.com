// Word entrances in seconds on the supplied master. The site copy starts on
// a short lead-in, without re-encoding the vocal.
function createPerformance(walker) {
 const cut=27.3883,beat=60/115
 const lines=[
   // Phrase end, text (a slash separates two lines), then one onset per word.
   [32.68,'Yeah',32.04],
   [34.80,'Marow on that shit, boy!',32.77,33.13,33.32,33.57,34.12],
   [37.21,'Feelin’ like Batman/Eatin’ like Pac-Man',35.19,35.50,35.68,36.20,36.51,36.72],
   [39.33,'Shootin’ like Kapkan/Your mans is a trash can',37.22,37.52,37.75,38.30,38.46,38.62,38.72,38.81,39.09],
   [41.43,'Fight it ’til the last man/My face lookin’ deadpan',39.34,39.51,39.58,39.71,39.83,40.10,40.37,40.50,40.66,40.91],
   [43.84,'Your bars lookin’ less than/Lookin’ like a caveman',41.44,41.57,41.71,41.96,42.19,42.44,42.70,42.84,42.96],
   [45.65,'I got the ministry',44.08,44.23,44.46,44.59],
   [47.70,'This is my industry',46.15,46.37,46.49,46.73],
   [49.79,'Y’all failin’ miserably',48.23,48.45,48.79],
   [51.74,'Playin’ my symphony',50.29,50.64,50.84],
   [52.99,'I got no words',51.90,52.03,52.16,52.39],
   [55.00,'These bitches followin’/me like some herds',53.00,53.25,53.57,54.02,54.19,54.34,54.52],
   [57.07,'Circle like birds/Lookin’ like nerds',55.01,55.31,55.57,56.07,56.39,56.64],
   [59.86,'I’m feelin’ greedy/I’m takin’ in thirds, uh',57.08,57.20,57.54,57.96,58.15,58.39,58.61,59.23],
   [62.37,'I’m in my element',60.75,60.97,61.10,61.27],
   [64.45,'Graceful and elegant',62.81,63.22,63.41],
   [66.58,'My success/I’m the celebrant',64.80,64.98,65.39,65.52,65.68],
   [68.06,'In the room I’m the elephant',66.69,66.84,66.96,67.17,67.34,67.49],
   [71.27,'I got…',68.07,68.96],
   [75.59,'Oh, I got problems',71.70,72.19,72.68,73.19],
   [77.98,'I know',75.88,76.28],
   [81.90,'I know',79.67,80.20],
   [88.08,'I can’t…',84.76,85.73],
   [92.32,'No, I can’t solve ’em',88.40,88.88,89.31,89.98,90.99],
   [94.67,'I know',92.55,93.02],
   [98.46,'I know',96.34,96.91],
   [101.52,'Yeah',100.88],
   [104.05,'I’m in a crisis/Feelin’ so lifeless',101.94,102.14,102.29,102.44,102.98,103.25,103.48],
   [106.18,'Wanna feel priceless/Feelings like vices',104.06,104.35,104.56,105.11,105.39,105.65],
   [108.22,'Turn down the brightness/Stand tall like cypress',106.19,106.34,106.50,106.67,107.21,107.43,107.58,107.76],
   [110.44,'No more politeness/I don’t feel righteous',108.23,108.42,108.65,109.28,109.40,109.64,109.84],
   [112.32,'This is my train',110.80,111.01,111.14,111.37],
   [114.33,'And I’m the conductor',112.71,112.91,113.12,113.33],
   [116.42,'Can’t stay in my lane',114.80,115.03,115.17,115.29,115.53],
   [118.19,'I’m a disruptor',116.98,117.21,117.37],
   [121.46,'I got…',118.20,119.12],
   [125.66,'Oh, I got problems',121.82,122.30,122.79,123.34],
   [128.07,'I know',125.96,126.40],
   [131.91,'I know',129.71,130.23],
   [138.16,'I can’t…',134.83,135.77],
   [142.43,'No, I can’t solve ’em',138.50,138.97,139.40,140.00,141.04],
   [144.73,'I know',142.67,143.11],
   [148.46,'I know',146.31,146.85],
   [161.49,'I know',159.25,159.75],
   [165.31,'I know',162.97,163.55]
 ]
 const bubble=walker.querySelector('.lyrics')
 const song=walker.querySelector('audio')
 let current,active=-1,words=[]
 function sing(time){
   const line=lines.find(([end,,start])=>time>=start&&time<end)
   if(line!==current){
     current=line
     active=-1
     bubble.hidden=!line
     bubble.replaceChildren()
     words=[]
     if(line){
       for(const row of line[1].split('/')){
         if(words.length)bubble.append(document.createElement('br'))
         for(const word of row.split(' ')){
           const span=document.createElement('span')
           span.textContent=word
           span.style.visibility='hidden'
           if(bubble.lastChild?.tagName==='SPAN')bubble.append(' ')
           bubble.append(span)
           words.push(span)
         }
       }
     }
   }
   if(!line)return false
   // Use media time, including on seeks and after buffering. Reserve the
   // whole line so the bubble and its tail stay still between syllables.
   let i=0
   while(time>=line[i+3])i++
   if(active!==i){
     active=i
     words.forEach((word,j)=>{
       word.style.visibility=j<=i?'visible':'hidden'
       word.classList.toggle('current',i===j)
     })
   }
   return time-line[i+2]<.16 || (line[i+3]??line[0])-time>.22
 }
 function pose(reduced,seat,center){
   const time=song.currentTime
   const vocal=sing(time+cut)
   const stride=time/(4*beat)
   walker.classList.toggle('walk-back',!reduced&&stride<1)
   if(reduced)return [center,40]
   if(stride<1)return [seat+(center-seat)*stride,Math.floor(stride*32)%8]
   const change=Math.floor((time-4*beat)/(beat*5/16))
   if(change<16)return [center,8+change]
   // Change back during the instrumental tail before walking to the chair.
   if(time+cut>=166)return [center,8+Math.max(0,15-Math.floor((time+cut-166)/.16))]
   const step=Math.floor((time-.038)*4/beat)%16
   return [center,(vocal?40:24)+step]
 }
 function reset(){
   song.pause()
   song.currentTime=0
   walker.classList.remove('walk-back')
   sing(0)
 }
 return {song,pose,reset}
}
