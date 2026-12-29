'use strict'
const one=(selector,root=document)=>root.querySelector(selector)
const many=(selector,root=document)=>Array.from(root.querySelectorAll(selector))
const theme=one('#theme'),wiki=one('#wiki')
const root=document.documentElement
function syncTheme(){
  const dark=root.dataset.mode==='dark',classic=root.dataset.mode==='wiki'
  theme.setAttribute('aria-pressed',String(dark))
  theme.title=dark?'Use light mode':'Use dark mode'
  wiki.textContent=classic?'exit wiki':'wiki'
  wiki.title=classic?'Return to light mode':'Use the wiki theme'
}
function setMode(mode,remember=true){
  root.dataset.mode=mode
  if(remember)try {sessionStorage.setItem('hg-mode',mode)} catch {}
  syncTheme()
}
syncTheme()
theme.onclick=()=>setMode(root.dataset.mode==='dark'?'light':'dark')
wiki.onclick=()=>{
  setMode(root.dataset.mode==='wiki'?'light':'wiki')
  // Show the new layout from the top, even after using the Contact link.
  if(location.hash && location.protocol!=='file:')history.replaceState(history.state,'',location.pathname+location.search)
  one('.mark').focus({preventScroll:true})
  window.scrollTo({top:0,behavior:'instant'})
}
window.addEventListener('pageshow',event=>{
  if(!event.persisted)return
  try {
    root.dataset.mode=sessionStorage.getItem('hg-mode')||'light'
    syncTheme()
  } catch {}
})
const menu=one('#menu')
function menuState(isOpen){
  document.body.classList.toggle('menu-open',isOpen)
  menu.setAttribute('aria-expanded',String(isOpen))
}
menu.onclick=()=>{
  const open=menu.getAttribute('aria-expanded')!=='true'
  menuState(open)
  if(open)one('nav a').focus()
}
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))menuState(false)})
document.addEventListener('click',e=>{if(!menu.contains(e.target))menuState(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('menu-open')){menuState(false);menu.focus()}})

const viewer=one('#viewer'), screenBox=one('.screen',viewer)
const entryLink=item=>one('.movie-link',item)||item
const soundButtons=many('.sound')
let muted=false, audioBlocked=false
function restoreSound(){
  try {muted=sessionStorage.getItem('hg-muted')==='true'} catch {}
  audioBlocked=false
  syncSound()
}
function syncSound(){
  const silent=muted||audioBlocked
  for(const button of soundButtons){
    const label=silent?'Unmute videos':'Mute videos'
    button.classList.toggle('muted',silent)
    button.setAttribute('aria-label',label)
    button.title=label
  }
}
function rememberSound(silent){
  muted=silent
  audioBlocked=false
  try {sessionStorage.setItem('hg-muted',String(muted))} catch {}
  syncSound()
}

// Reuse one inline player so two cards can never speak at once.
function setupPreviews(){
  if(!soundButtons.length)return ()=>{}
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const songs=many('.stage audio')
  const clip=document.createElement('video')
  clip.loop=true
  clip.playsInline=true
  clip.disablePictureInPicture=true
  clip.setAttribute('aria-hidden','true')
  let current=null,timer
  function stop(){
    clearTimeout(timer)
    timer=null
    if(!current)return
    current.classList.remove('playing')
    current=null
    clip.pause()
    clip.removeAttribute('src')
    clip.load()
    clip.remove()
  }
  async function play(card){
    try {
      await clip.play()
    } catch(error){
      if(current!==card||error.name==='AbortError')return
      if(error.name!=='NotAllowedError'||clip.muted){stop();return}
      // Some browsers need a click first. Never save that restriction as a user choice.
      clip.muted=true
      audioBlocked=true
      syncSound()
      return play(card)
    }
    if(current!==card)return
    if(!clip.muted&&audioBlocked){audioBlocked=false;syncSound()}
    card.classList.add('playing')
  }
  restoreSound()
  // Keep hover previews from talking over the hidden performance.
  for(const song of songs)song.addEventListener('play',stop)
  window.addEventListener('pageshow',event=>{if(event.persisted)restoreSound()})
  for(const button of soundButtons){
    const card=button.closest('.movie')
    button.hidden=false
    button.onclick=()=>{
      rememberSound(!(muted||audioBlocked))
      if(current){
        clip.muted=muted
        if(!muted)play(current)
      }
    }
    // Closing the viewer or scrolling a card under a stationary cursor should stay quiet.
    card.addEventListener('pointermove',event=>{
      if(current||timer||event.pointerType!=='mouse'||reduce.matches||viewer.open||document.hidden)return
      timer=setTimeout(()=>{
        timer=null
        if(card.hidden||viewer.open||document.hidden||songs.some(song=>!song.paused)||!card.matches(':hover'))return
        current=card
        clip.muted=muted
        clip.src=entryLink(card).href
        one('.crop',card).prepend(clip)
        play(card)
      },110)
    })
    card.addEventListener('pointerleave',stop)
    card.addEventListener('pointercancel',stop)
  }
  window.addEventListener('blur',stop)
  window.addEventListener('pagehide',stop)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
  reduce.addEventListener('change',stop)
  return stop
}
const stopPreview=setupPreviews()
one('#gravity').addEventListener('click',stopPreview)
// A row shares one image height. The HTML dimensions are available before
// lazy-loaded images arrive, so filtering does not need to wait for them.
const gallery=one('.gallery')
const compact=matchMedia('(max-width: 900px)')
function arrangePhotos(){
  if(!gallery)return
  const items=many('.photo:not([hidden])',gallery)
  const columns=compact.matches?2:3
  for(let start=0;start<items.length;){
    const remaining=items.length-start
    const count=remaining===columns+1?(columns===3?2:3):Math.min(columns,remaining)
    const row=items.slice(start,start+count)
    const ratios=row.map(item=>{
      const image=one('img',item)
      return +image.getAttribute('width') / +image.getAttribute('height')
    })
    const total=ratios.reduce((a,b)=>a+b,0)
    row.forEach((item,i)=>{
      item.style.setProperty('--share',ratios[i]/total)
      item.style.setProperty('--gaps',count-1)
    })
    start+=count
  }
}
if(gallery){
  arrangePhotos()
  compact.addEventListener('change',arrangePhotos)
}
const buttons=many('[data-filter]')
function filter(kind){
  stopPreview()
  const grid=one('.selected')
  if(grid)grid.dataset.selection=kind
  buttons.forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.filter===kind)))
  many('main [data-gallery] .entry').forEach(el=>{
    const match=el.dataset.pages?'print':el.classList.contains('movie')?'video':'photography'
    el.hidden=kind!=='all' && el.dataset.kind!==kind && match!==kind
  })
  arrangePhotos()
  many('.more a').forEach(a=>a.hidden=kind!=='all'&&!a.getAttribute('href').startsWith(kind))
}
// Link directly to a collection without downloading any of its videos.
const initialFilter=new URLSearchParams(location.search).get('category')
if(buttons.some(el=>el.dataset.filter===initialFilter))filter(initialFilter)
buttons.forEach(el=>el.onclick=()=>{
  const kind=el.dataset.filter
  filter(kind)
  if(location.protocol==='file:')return
  const url=new URL(location.href)
  if(kind==='all')url.searchParams.delete('category')
  else url.searchParams.set('category',kind)
  history.replaceState(null,'',url)
})

function counter(el,index,length){
  const fmt=n=>String(n).padStart(2,'0')
  el.innerHTML=fmt(index+1)+' <span>/ '+fmt(length)+'</span>'
}
function pager(container,turn){
  one('.prev',container).onclick=()=>turn(-1)
  one('.next',container).onclick=()=>turn(1)
}
function swipes(el,turn){
  let origin
  el.addEventListener('touchstart',e=>{origin=e.touches.length===1&&!e.target.closest('video')?e.touches[0]:null},{passive:true})
  el.addEventListener('touchend',e=>{
    if(!origin||el.classList.contains('zoomed'))return
    const x=e.changedTouches[0].clientX-origin.clientX, y=e.changedTouches[0].clientY-origin.clientY
    if(Math.abs(x)>42&&Math.abs(x)>1.35*Math.abs(y))turn(x<0?1:-1)
    origin=null
  },{passive:true})
}
let entries=[],active=0,issue=null
function clearScreen(){
  const video=one('video',viewer)
  if(video){video.onerror=video.onvolumechange=null;video.pause();video.removeAttribute('src');video.load()}
  const picture=one('img',screenBox)
  if(picture)picture.onerror=null
  screenBox.replaceChildren()
  screenBox.classList.remove('zoomed')
  screenBox.scrollTo(0,0)
}
function view(step){
  clearScreen()
  const length=issue?Number(issue.dataset.pages):entries.length
  active=(active+step+length)%length
  const item=issue||entries[active],title=item.dataset.caption
  const caption=one('.caption',viewer)
  caption.textContent=title||''
  function showError(){
    if((issue||entries[active])!==item||!viewer.open)return
    const fallback=document.createElement('a')
    fallback.href=entryLink(item).href
    fallback.textContent='Open the file'
    screenBox.replaceChildren(fallback)
  }
  const preview=one('img',item)
  if(issue){
    const image=new Image()
    image.alt=title+', page '+(active+1)
    image.onerror=showError
    image.src=active===0?preview.src:item.href.replace(/\.pdf$/,'-'+(active+1)+'.webp')
    const zoom=document.createElement('button')
    zoom.className='page-zoom'
    zoom.setAttribute('aria-label','Enlarge '+image.alt)
    zoom.setAttribute('aria-pressed','false')
    zoom.onclick=()=>{
      const large=screenBox.classList.toggle('zoomed')
      zoom.setAttribute('aria-pressed',String(large))
      screenBox.scrollTo(0,0)
    }
    zoom.append(image)
    screenBox.append(zoom)
    const link=document.createElement('a')
    link.className='pdf'
    link.href=item.href
    link.target='_blank'
    link.rel='noopener'
    link.textContent='Open PDF'
    caption.append(' ',link)
  } else if(item.classList.contains('movie')){
    if(audioBlocked){audioBlocked=false;syncSound()}
    const video=document.createElement('video')
    video.onerror=showError
    video.playsInline=true
    video.controls=true
    video.muted=muted
    video.onvolumechange=()=>{if(video.muted!==muted)rememberSound(video.muted)}
    video.poster=preview.src
    video.setAttribute('aria-label',title)
    video.onloadedmetadata=()=>screenBox.style.setProperty('--ratio',video.videoWidth/video.videoHeight)
    screenBox.style.setProperty('--ratio',preview.naturalWidth/preview.naturalHeight||1)
    video.src=entryLink(item).href
    screenBox.append(video)
    video.play().catch(()=>{}) // The native play control is available if autoplay is disabled.
  } else {
    const picture=new Image()
    picture.onerror=showError
    picture.alt=preview.alt
    picture.srcset=preview.srcset+', '+item.href+' '+item.dataset.width+'w'
    picture.sizes='(max-width: 760px) 94vw, 90vw'
    picture.src=item.href
    screenBox.append(picture)
  }
  counter(one('.count',viewer),active,length)
}
many('.entry').forEach(el=>entryLink(el).addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!viewer.showModal)return
  e.preventDefault()
  stopPreview()
  issue=el.dataset.pages?el:null
  // Covers open a page-by-page reader. Photo/video navigation skips them.
  entries=issue?[]:many('.entry:not([hidden],.paper)',el.closest('[data-gallery]'))
  active=issue?0:entries.indexOf(el)
  for(const name of ['prev','next']){
    one('.'+name,viewer).setAttribute('aria-label',(name==='prev'?'Previous ':'Next ')+(issue?'page':'item'))
  }
  viewer.showModal()
  view(0)
}))
viewer.addEventListener('close',clearScreen)
one('.close',viewer).onclick=()=>viewer.close()
viewer.onclick=e=>{if(e.target.classList.contains('viewer-inner'))viewer.close()}
pager(viewer,view)
swipes(screenBox,view)

document.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.target.tagName==='VIDEO')return
  const step=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0
  if(!step)return
  if(viewer.open&&!viewer.classList.contains('extra'))view(step)
})
