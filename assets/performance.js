// Word entrances in seconds on the supplied master. The site copy starts on
// a short lead-in, without re-encoding the vocal.
function createPerformance(walker) {
 const problems=[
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
 const [first,second]=walker.querySelectorAll('audio')
 const root=document.documentElement
 const car=createM3(walker.parentElement.querySelector('.drive'))
 let song=first,lines,cut,beat,tail,prior,mode
 function select(french){
   prior=root.dataset.mode||'light'
   mode=french?'light':'dark'
   root.dataset.show=french?'jamais':'problems'
   setMode(mode,false)
   song=french?second:first
   lines=french?jamaisLines:problems
   bubble.lang=french?'fr':'en'
   cut=french?14.64056:27.3883
   beat=60/(french?95:115)
   tail=french?157.27:166
   return song
 }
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
   if(song===first)car.drive(time,reduced)
   const vocal=sing(time+cut)
   const stride=time/(4*beat)
   walker.classList.toggle('walk-back',!reduced&&stride<1)
   if(reduced)return [center,40]
   if(stride<1)return [seat+(center-seat)*stride,Math.floor(stride*32)%8]
   const change=Math.floor((time-4*beat)/(beat*5/16))
   if(change<16)return [center,8+change]
   // Change back during the instrumental tail before walking to the chair.
   if(time+cut>=tail){
     const interval=song===first ? .16 : .085
     return [center,8+Math.max(0,15-Math.floor((time+cut-tail)/interval))]
   }
   const downbeat=song===first ? .038 : .09
   const step=Math.floor((time-downbeat)*4/beat)%16
   return [center,(vocal?40:24)+step]
 }
 function reset(){
   song.pause()
   song.currentTime=0
   car.hide()
   delete root.dataset.show
   if(root.dataset.mode===mode)setMode(prior,false)
   walker.classList.remove('walk-back')
   sing(0)
 }
 return {song,select,pose,reset,measure:car.measure}
}
const jamaisLines=[
 [18.68,'Ouais, ouais',17.61,17.83],
 [20.32,'Ah',19.85],
 [23.39,'J’ai dit/Jamais dans ma vie',20.85,21.12,21.51,22.07,22.30,22.81],
 [24.98,'Je peux être un rappeur',23.41,23.61,23.81,24.06,24.31],
 [27.52,'Mais maintenant je pense/que j’étais un menteur',25.14,25.34,25.83,26.02,26.29,26.41,26.77,27.00],
 [29.89,'La vie d’un rat/C’est la vie pour moi',27.74,27.91,28.11,28.28,28.71,28.98,29.13,29.35,29.56],
 [32.64,'Je l’ai donné, bon rap/Comme un, deux, trois',29.93,30.06,30.23,30.55,30.77,31.09,31.43,31.74,32.05],
 [35.23,'Pas de question/Nous sommes les meilleurs',33.04,33.25,33.45,34.13,34.34,34.54,34.71],
 [37.68,'Et tout le monde regarde/Ils sont tous veilleurs',35.29,35.45,35.62,35.74,36.04,36.68,36.83,37.04,37.25],
 [39.99,'Nous avons la chance/Excusez-moi',37.95,38.18,38.43,38.60,39.13],
 [42.44,'Chouette depuis enfance/Danse juste comme ça',40.03,40.39,40.75,41.29,41.56,41.83,42.12],
 [45.36,'Le virus est là',44.17,44.33,44.82,45.02],
 [47.14,'Je sais pas ce qu’il fera',45.40,45.55,45.72,45.92,46.14,46.49],
 [48.75,'Mais je sais/une seule chose',47.17,47.34,47.51,47.68,47.88,48.19],
 [51.61,'La musique est belle/Jolie comme les roses',49.05,49.26,49.74,49.95,50.39,50.77,50.97,51.17],
 [52.82,'Je choisis laquelle',51.64,51.78,52.18],
 [55.22,'Attention/Fais attention à moi',53.03,53.99,54.21,54.69,54.87],
 [57.94,'Dans quelques années/Tout le monde regardera',55.40,55.60,55.94,56.42,56.60,56.78,57.11],
 [60.24,'Très simple/Juste comme mes paroles',58.06,58.44,59.15,59.40,59.63,59.81],
 [60.97,'But these days',60.27,60.40,60.61],
 [63.16,'Simple lyrics are/gettin’ them bankrolls',60.99,61.33,61.63,61.79,62.09,62.33],
 [65.92,'Un étudiant/dans une grande place',63.73,63.95,64.67,64.86,65.04,65.36],
 [68.43,'Avec un esprit/vraiment audace',66.34,66.61,66.82,67.33,67.79],
 [70.90,'Jamais dans ma vie/C’est le dicton',68.84,69.13,69.32,69.47,69.75,69.96,70.13],
 [73.37,'Mais maintenant, c’est/le temps pour Ronny Ron',71.00,71.26,71.76,71.95,72.10,72.36,72.57,72.95],
 [75.39,'Oui, je peux être/un rappeur',73.39,73.70,73.92,74.12,74.45,74.72],
 [77.91,'Et maintenant je n’étais/pas un menteur',75.49,75.71,76.15,76.31,76.59,76.91,77.22],
 [80.18,'La vie d’un rat/C’est la vie pour moi',78.10,78.22,78.42,78.73,79.03,79.22,79.35,79.56,79.76],
 [82.94,'Je leur donne le bon rap/Comme un, deux, trois',80.53,80.69,80.83,81.07,81.23,81.45,81.65,82.08,82.29,82.55],
 [85.58,'Pas de question/Nous sommes les meilleurs',83.29,83.56,83.74,84.20,84.45,84.71,84.96],
 [87.89,'Et tout le monde regarde/Ils sont tous veilleurs',85.65,85.81,85.99,86.12,86.39,86.94,87.11,87.36,87.51],
 [90.24,'Nous avons la chance/Excusez-moi',88.24,88.51,88.78,88.94,89.44],
 [93.13,'Chouette depuis enfance/Danse juste comme ça',90.56,90.87,91.19,91.73,92.02,92.28,92.62],
 [95.72,'Jacky Jack et Ronny Ron/Le duo parfait',93.56,93.85,94.06,94.17,94.39,94.56,94.76,95.14],
 [98.28,'Écoute-moi/Je veux parler',95.98,96.96,97.23,97.54],
 [100.89,'Jamais dans ma vie/Je peux rester calme',98.50,98.89,99.10,99.27,99.50,99.69,99.98,100.32],
 [103.28,'Now can somebody in here/get me some lip balm?',101.03,101.22,101.36,101.74,101.91,102.17,102.37,102.53,102.71,102.94],
 [105.63,'Très chic, juste comme/mes vêtements',103.64,103.81,104.04,104.33,104.65,104.91],
 [108.17,'Quand je rappe, les/personnes disent lentement',105.88,106.14,106.30,106.56,106.71,107.13,107.41],
 [110.88,'Mon succès, inévitable',108.51,108.85,109.61],
 [113.44,'Et mes rimes/Très formidables',110.91,111.11,111.32,111.91,112.20],
 [115.73,'Encore et encore',114.13,114.61,114.89],
 [117.95,'C’est la vie',116.70,117.02,117.27],
 [120.64,'Moi, comme pur or',119.07,119.52,119.86,120.16],
 [123.12,'J’ai besoin d’un prix',121.59,121.87,122.19,122.55],
 // Both voices sing the final refrain.
 [126.08,'Oui, je peux être/un rappeur',123.87,124.28,124.51,124.73,125.02,125.27],
 [128.51,'Et maintenant je n’étais/pas un menteur',126.15,126.36,126.78,126.97,127.25,127.54,127.98],
 [130.92,'La vie d’un rat/C’est la vie pour moi',128.75,128.95,129.17,129.40,129.77,129.99,130.16,130.37,130.58],
 [133.73,'Je l’ai donné, bon rap/Comme un, deux, trois',131.00,131.14,131.32,131.62,131.85,132.17,132.49,132.78,133.10],
 [136.21,'Pas de question/Nous sommes les meilleurs',134.09,134.30,134.50,135.18,135.39,135.59,135.76],
 [138.76,'Et tout le monde regarde/Ils sont tous veilleurs',136.35,136.51,136.67,136.80,137.09,137.73,137.88,138.09,138.30],
 [141.01,'Nous avons la chance/Excusez-moi',139.00,139.23,139.49,139.66,140.18],
 [143.82,'Chouette depuis enfance/Danse juste comme ça',141.08,141.44,141.80,142.34,142.61,142.89,143.17],
 [146.95,'Ouais, ouais',145.68,145.98],
 [148.45,'Ronny Ron et Jacky Jack',147.03,147.28,147.48,147.62,147.99],
 [152.64,'Jusqu’à mort !',149.13,149.93],
 [155.82,'Au revoir',154.87,155.12],
 [157.27,'À plus !',156.11,156.40]
]
