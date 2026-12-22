import {escapeHTML as esc,icon as i} from './icons.js'
import {pill,glyph,specimen,disabled} from './example-kit.js'
import {setupWindow,setupState,revealDashboard,hostChoices,layoutChooser,displayOptions,recovery,accessTile} from './setup-preview.js'

function finishCheck(s,api,allow){
  s.access=allow?'allowed':'off'
  s.index=allow?3:s.pref?1:0
  api.draw(api.act(allow?'continue':'restore'),allow?'Calendar access restored. The agenda replaces the status in place.':'Access is still off. You can try again or continue.')
}
function step(s,n){
  Object.assign(s,{index:n,welcome:n===0,display:n===1,apps:n===2,pref:n>=4,result:n===5,edit:false})
}
function stepExample(type){
  const access=type==='access',display=type==='display',tour=type==='window'
  return {
    labels:tour?['Welcome','Appearance','Agent apps','Dashboard','Preferences','First reveal']:access?['Dashboard','Preferences','Checking','Restored','Compact']:display?['Main display','Independent','Floating Island','Compact']:['Essentials','Build Your Own','Add widgets','Saved'],
    make(index){
      const s={...setupState(),index,display,compact:false}
      if(tour)step(s,index)
      else if(access)Object.assign(s,{pref:index>0,access:index===2?'checking':index===3?'allowed':'off',compact:index===4})
      else if(display)Object.assign(s,{show:index?'Independent':'Main display',external:index>1?'Floating Island':'Notch',compact:index===3})
      else if(index)Object.assign(s,{preset:4,custom:index>1?['clock','calendar']:[],saved:index===3?['clock','calendar']:[],edit:index===2})
      return s
    },
    part(small){
      if(tour)return specimen(346,hostChoices({...setupState(),hosts:[true,false,false]}),'setup-part native')
      if(access)return specimen(382,`<div class="permission-preview">${accessTile('off')}${recovery()}</div>`)
      if(display)return specimen(346,displayOptions(this.make(2)),'setup-part')
      return specimen(346,layoutChooser(this.make(0)),'setup-part')
    },
    layout:(s,width)=>s.compact||width<920,
    render(s,width){
      if(s.result)return specimen(700,revealDashboard(s),'attached-preview')
      const compact=this.layout(s,width)
      return specimen(compact?766:968,setupWindow({...s,compact}),'window-stage')
    },
    hint:s=>s.result?'The selected layout is ready. Close the dashboard to return to Preferences.':
      tour?'Sample setup. App selection, configuration and settings stay in this example.':access?s.access==='checking'?'Escape simulates returning without access.':'System Settings is simulated. Calendar access is optional.':
      display?'Choose Independent to change External Display. Collapse and expand the preview to check its position.':
      'Choose a preset or build a layout. Done keeps your sample. Cancel restores the previous layout.',
    input(s,key,el,api){
      if(key==='query'){
        const rows=[...api.root.querySelectorAll('[data-match]')]
        for(const row of rows)row.hidden=!row.dataset.match.includes(el.value.toLowerCase().trim())
        api.get('.no-widget').hidden=rows.some(r=>!r.hidden)
        return
      }
      if(key.startsWith('app-')){
        s.hosts[Number(key.slice(4))]=el.checked
        api.get(api.act('continue')).disabled=!s.hosts.some(Boolean)
        return
      }
      if(key==='seek')return
      s[key]=key==='preset'?Number(el.value):key==='glass'?el.value==='true':key==='login'?el.checked:el.value
      if(key==='preset'&&!access&&!tour)s.index=s.preset===4?s.custom.length?3:1:0
      if(display&&!s.compact)s.index=s.show!=='Independent'?0:s.external==='Floating Island'?2:1
      const field='[data-field="'+key+'"]'+(el.type==='radio'?':checked':'')
      const top=api.get('.setup-column').scrollTop
      api.draw(field)
      api.get('.setup-column').scrollTop=top
      api.get(field)?.scrollIntoView({block:'nearest',inline:'nearest'})
    },
    key(s,e,api){
      if(e.key!=='Escape')return
      if(s.result){e.preventDefault();api.press('close')}
      else if(s.access==='checking'){e.preventDefault();finishCheck(s,api,false)}
      else if(s.edit||s.pref||tour&&!s.welcome)api.press('back')
    },
    bind(s,api){
      if(s.access==='checking')api.after(1900,()=>finishCheck(s,api,true))
    },
    click(s,key,api){
      const {act,draw,say}=api
      if(s.result){
        if(key==='close'){
          if(tour)step(s,4)
          s.result=false;draw(act('continue'));return
        }
        if(key==='pin'){s.pinned=!s.pinned;draw(act(key));return}
        const target=api.get(act(key))?.closest('.mini-calendar,.mini-music,.mini-clock')
        const part=target?.matches('.mini-calendar')?'calendar':target?.matches('.mini-music')?'music-media':target?'clock':null
        const path=part?'widgets/'+part:({editor:'components/widget-editing',settings:'components/settings',connect:'components/app-configuration',add:'components/widget-editing'})[key]
        if(path)location.hash='#/'+path
        return
      }
      if(tour&&!s.edit&&['continue','back','later'].includes(key)){
        if(s.apps&&key==='later')s.hosts.fill(false)
        if(s.apps)s.files=api.get('.file-consent details').open
        const configured=s.apps&&key==='continue'
        step(s,Math.min(5,Math.max(0,s.index+(key==='back'?-1:1))))
        draw(act(s.result?'close':s.apps?'later':'continue'),configured?'Sample selection kept. Reopen the chosen apps to connect.':undefined)
        return
      }
      if(key==='check'){say('Sample scan complete. The same three apps are available.');return}
      if(key==='manual'){location.hash='#/components/app-configuration';return}
      if(key==='toggle'){s.collapsed=!s.collapsed;draw(act(key));return}
      if(key==='restore'){
        s.access='checking';s.index=2
        draw(act('continue'),'Checking Calendar access. Press Escape to keep it off.')
        return
      }
      if(key==='edit'){
        s.saved=[...s.custom];s.edit=true;s.collapsed=false;if(!access&&!tour)s.index=2
        draw('[data-field=query]');return
      }
      if(key.startsWith('select-')){
        const id=key.slice(7)
        if(s.custom.includes(id))s.custom=s.custom.filter(k=>k!==id)
        else s.custom.push(id)
        const field=api.get('[data-field=query]'),query=field.value
        draw(act(key))
        const next=api.get('[data-field=query]');next.value=query;this.input(s,'query',next,api)
        return
      }
      if(s.edit){
        if(key==='back')s.custom=[...(s.saved||[])]
        s.edit=false
        if(!access&&!tour)s.index=s.custom.length?3:1
        draw(act('edit'),key==='back'?'Previous selection restored.':'Custom layout saved in this example.')
        return
      }
      if(display){
        if(key==='back'){Object.assign(s,this.make(0));draw(act('back'),'Returned to the initial placement.')}
        else say('Placement kept for this preview. No display settings changed.')
        return
      }
      if(key==='back'&&!s.pref){if(s.preset!==0){s.preset=0;s.index=0;draw(act('back'))}else say('This example begins at the dashboard step.');return}
      if(key==='continue'&&s.pref){
        if(s.access==='checking')s.access='off'
        s.result=true
        draw(act('close'),s.access==='allowed'?'Dashboard opened with your selected layout.':'The dashboard can open without Calendar. Access stays off.')
        return
      }
      if(s.access==='checking')s.access='off'
      s.pref=key==='continue'
      if(access)s.index=s.access==='allowed'?3:s.pref?1:0
      draw(act(s.pref?'continue':'back'))
    }
  }
}
const appRow=(name,status)=>`<div class="sample-item app-outcome">
    <div>${status==='Configured'?i('complete',18):status==='Checking…'?i('busy',18):i('alert',18)}${name}<span>${status}</span></div>
    ${status==='Needs review'?`<div class="review-unavailable">An Atop entry already exists. Its configuration hasn’t been changed.
      ${pill('review','Review Configuration…','primary')}</div>`:''}
  </div>`
// A fictional command is shown only to illustrate a single-value copy action.
const command='command = "/Applications/Example.app/Contents/MacOS/example-helper"'
const configReview=s=>`<div class="config-review">
  <div>${i('code',20)}Review Codex configuration</div>
  <p>Find the existing Atop entry in the sample file. If the command differs, update only that line and save the file.</p>
  <div class="sample-command"><span>Example configuration ${glyph('copy','Copy sample command',s.copied?'check':'copy',14,'glass')}</span>
  <code>${esc(command)}</code></div>
  <p role="status">${s.failed?'The saved command still differs. Check the Atop entry and try again.':s.checking?'Checking the saved entry…':'Try Again checks the saved entry without changing your file.'}</p>
  <div>${pill('skip','Continue Without Codex','quaternary')+pill('cancel','Cancel')+pill('retry','Try Again','primary',disabled(s.checking))}</div></div>`
const configuration={
  labels:['Needs review','Review','Retry','Configured'],
  make:index=>({index,review:index===1||index===2,failed:index===2,configured:index===3}),
  part:()=>specimen(346,appRow('Codex','Needs review'),'setup-part'),
  render:s=>s.review?specimen(576,configReview(s),'window-stage'):
    specimen(382,`<div class="app-outcomes">${appRow('Claude Desktop','Configured')+appRow('Codex',s.skip?'Skipped':s.configured?'Configured':'Needs review')}
    <p>${s.configured?'Reopen both apps to connect.':'Reopen Claude Desktop to connect.'}</p></div>`,'framed'),
  hint:()=> 'Simulated checks use a fictional command. Copying it never edits a file or changes the app status.',
  key(s,e,{press}){if(s.review&&e.key==='Escape')press('cancel')},
  async click(s,key,api){
    const {draw,act,after,say}=api
    if(key==='copy'){
      try{await navigator.clipboard.writeText(command);if(!s.review)return;s.copied=true;draw(act('copy'),'Only the sample command was copied.')}
      catch{say('Clipboard unavailable. Select the sample command to copy it.')}
      return
    }
    if(key==='retry'){
      s.failed=false;s.checking=true;draw(act('cancel'))
      after(1100,()=>{s.checking=false;s.configured=true;s.index=3;s.review=false;draw('[data-option="3"]','Both entries are configured. Reopen the apps to connect.')})
      return
    }
    s.checking=false;s.review=key==='review';s.index=s.review?1:0;s.skip=key==='skip'
    draw(s.review?act('copy'):s.skip?'[data-reset]':act('review'))
  }
}
export const setup={'setup-window':stepExample('window'),'calendar-access':stepExample('access'),'dashboard-setup':stepExample('layout'),'display-placement':stepExample('display'),'app-configuration':configuration}
