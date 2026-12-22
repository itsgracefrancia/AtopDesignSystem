import {icon as i} from './icons.js'
import {tag,glyph,specimen,time,disabled} from './example-kit.js'

const tracks=[
  {title:'A Slow Return to the Northern Shore at Dawn',art:'northern-shore',duration:226,start:80},
  {title:'Still Water',art:'still-water',duration:192,start:3},
  {title:'Open Sky',duration:192,start:3},
  {title:'Station North',art:'northern-shore',live:true,artist:'Live broadcast'},
  {title:'Intervals',art:'still-water',limited:true}
]
const sizes={compact:20,player:80,widget:46}
const trackInfo=s=>tracks[s.track??0]
export function signal(s,mode='widget'){
  const t=trackInfo(s),levels=t.art==='northern-shore'?[7,12,17,9,13]:[9,15,7,17,11]
  const factor=mode==='compact'?.9:mode==='player'?1.3:1.1
  return `<span aria-hidden="true" class="wave-bars ${s.paused?'quiet':''}" data-palette="${t.art||'white'}">
    ${levels.map((h,n)=>`<span style="--peak:${(h*factor).toFixed(1)}px;--beat:${n*-130}ms"></span>`).join('')}</span>`
}
export function cover(s,mode='widget'){
  const t=trackInfo(s),size=sizes[mode]
  return `<span class="media-art" style="--cover:${size}px">${t.art?
    `<img alt="" src="./assets/${t.art}${mode==='widget'?'':'-'+mode}.svg" width="${size}" height="${size}">`:i('music',Math.round(size*.49))}</span>`
}
const position=s=>`<div class="scrubber">
  <input type="range" data-field="seek" aria-label="Track position" min="0" max="${trackInfo(s).duration}" value="${s.at}"
    aria-valuetext="${time(s.at)} of ${time(trackInfo(s).duration)}" style="--progress:${100*s.at/trackInfo(s).duration}%">
  <span aria-hidden="true"><span>${time(s.at)}</span><span>−${time(trackInfo(s).duration-s.at)}</span></span></div>`
export function musicTile(s,large=false){
  const t=trackInfo(s),mode=large?'player':'widget'
  const top=cover(s,mode)+`<span class="track-label"><b>${t.title}</b><small>${t.artist||'Linden &amp; Reed'}</small></span>`+signal(s,mode)
  const control=(key,label,icon,no)=>tag(key,i(icon,large?28:20),`aria-label="${label}" title="${label}" ${disabled(no)}`)
  return `<div class="at-tile media-transport ${large?'expanded-player':''} ${t.live?'broadcast':''}" data-palette="${t.art||'white'}">
    ${large?`<div class="media-info">${top}</div>`:tag('expand',top,`class="media-info" aria-description="Expand player" title="Expand player"`)}
    ${t.live?'':t.limited?'<small class="media-limited">Playback controls unavailable</small>':position(s)}
    <div class="transport">${control('previous','Previous track','backward',t.limited||t.live)}
      ${control('play',s.paused?'Play':'Pause',s.paused?'play':'pause',t.limited)}
      ${control('next','Next track','forward',t.limited||t.live)}
    </div></div>`
}
export function compactPlayer(s){
  const t=trackInfo(s)
  return `<div class="surface compact-surface media-cap">
    ${tag('expand',cover(s,'compact'),`aria-label="Expand ${t.title}"`)}
    <span class="camera"></span>
    ${tag('expand',signal(s,'compact'),'aria-label="Open player"')}</div>`
}
const make=index=>{
  const track=[0,0,0,2,3,4][index]
  return {index,track,at:tracks[track].start||0,view:index===1?'compact':index===2?'player':'widget'}
}
function updatePosition(s,get){
  const seek=get('[data-field=seek]')
  if(!seek)return
  seek.value=s.at
  seek.style.setProperty('--progress',s.at/trackInfo(s).duration*100+'%')
  seek.setAttribute('aria-valuetext',time(s.at)+' of '+time(trackInfo(s).duration))
  const [elapsed,left]=get('.scrubber>span').children
  elapsed.textContent=time(s.at)
  left.textContent='−'+time(trackInfo(s).duration-s.at)
}
export const music={
  labels:['Widget','Notch','Player','No artwork','Live','Unavailable'],make,
  part:()=>specimen(316,musicTile(make(0)),'bare'),
  render(s){
    if(s.view==='compact')return specimen(316,compactPlayer(s),'attached-preview')
    if(s.view==='player')return specimen(448,`<div class="surface player-sheet">
      <div class="player-header">${glyph('widget','Show widget','grid',14,'glass')}
      ${glyph('pin',s.pinned?'Unpin':'Pin',s.pinned?'pinned':'pin',13,'glass')}
      ${glyph('close','Collapse player','x',12,'glass')}</div>
      ${musicTile(s,true)}</div>`,'attached-preview')
    return specimen(352,musicTile(s),'tile-stage')
  },
  hint:s=>s.view==='compact'?'Click the cover or waveform to expand the player.':
    'Simulated playback. The widget, notch and player share a track and position.',
  input(s,key,input,{get}){s.at=Number(input.value);updatePosition(s,get)},
  key(s,e,{press}){if(e.key==='Escape'&&s.view==='player')press('close')},
  select(s,index){
    if(index===1||index===2||index===0&&!trackInfo(s).live&&!trackInfo(s).limited)
      return {...s,index,view:['widget','compact','player'][index]}
    return make(index)
  },
  click(s,key,{act,draw}){
    if(key==='play')s.paused=!s.paused
    if(key==='pin')s.pinned=!s.pinned
    if(key==='previous'||key==='next'){
      s.track=(s.track+(key==='next'?1:2))%3
      s.at=trackInfo(s).start
      if(s.view==='widget')s.index=s.track===2?3:0
    }
    if(key==='expand'){s.view='player';s.index=2;key='close'}
    else if(key==='close'){s.view='compact';s.index=1;key='expand'}
    else if(key==='widget'){s.view='widget';s.index=[0,0,3,4,5][s.track];key='expand'}
    draw(act(key))
  },
  bind(s,{get,draw}){
    if(s.paused||!trackInfo(s).duration)return
    const handle=setInterval(()=>{
      if(!get('.sample-stage')?.offsetWidth||document.hidden)return
      s.at++
      if(s.at>=trackInfo(s).duration){s.at=trackInfo(s).duration;s.paused=true;draw()}
      else updatePosition(s,get)
    },1000)
    return ()=>clearInterval(handle)
  }
}
