import { icon as i, escapeHTML as esc } from './icons.js'

const slug = label => label.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'')
const inline = value => esc(value)
  .replace(/\x60([^\x60]+)\x60/g,'<code>$1</code>')
  .replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>')
  .replace(/\[([^\]]+)\]\((#\/[a-z0-9/:-]+)\)/g,'<a href="$2">$1</a>')

export function createContent({site, components, tokens, inventory, journeys, checks, pages}) {
  const route = path => pages.find(page=>page.path===path)
  const linkCard = (path,icon,detail) =>{
    const page=route(path)
    return `<a class="link-card" href="#/${path}">
      <div class="card-top">${i(icon,21)}${i('arrow',17)}</div>
      <strong>${esc(page.title)}</strong><span>${esc(detail||page.lead)}</span>
      </a>`
  }
  const cards = list => `<div class="cards">${list.map(args=>linkCard(...args)).join('')}</div>`
  const list = section => `<div class="page-list">${site.sections.find(s=>s.id===section).pages.slice(1).map(p=>
    `<a href="#/${p.path}"><div><strong>${esc(p.title)}</strong><span>${esc(p.lead)}</span></div>${i('right',16)}</a>`).join('')}</div>`
  function catalogue() {
    return `<div class="cards">${components.map(c=>linkCard('components/'+c.id,c.icon,c.description)).join('')}</div>`
  }
  function componentMeta(page) {
    const c=components.find(c=>'components/'+c.id===page.path)
    return `<dl class="definition"><div><dt>Family</dt><dd>${esc(c.group)}</dd></div><div><dt>States</dt><dd>${esc(c.states)}</dd></div>
      <div><dt>Properties</dt><dd>${esc(c.properties)}</dd></div></dl>`
  }
  function tokenGroup(group) {
    const name='token-'+group.id
    return `<section class="token-section" id="${name}">
      <h3>${esc(group.label)}</h3>
      <div class="token-list">${group.items.map(({name,value,use})=>{
        let visual=i('layers',20)
        if(group.id==='colour') visual=`<span class="chip-sample" style="background-color:${value}"></span>`
        if(group.id==='type') visual=`<span style="font-size:${value}">Aa</span>`
        if(group.id==='motion') visual=i('clock')
        if(group.id==='spacing'||group.id==='size') visual=`<span class="measure" style="width:clamp(2px,${value},28px)"></span>`
        return `<div class="token" id="token-${name}">
          <span class="sample ${group.id}" aria-hidden="true">${visual}</span>
          <div><button class="token-name" data-copy="--at-${name}" aria-label="Copy variable --at-${name}">--at-${name}</button><span>${esc(use)}</span></div>
          <button class="copy-value" data-copy="${value}" aria-label="Copy ${name} value ${value}">${value} ${i('copy',14)}</button>
        </div>`
      }).join('')}</div></section>`
  }
  function tokenList(key) {return tokens.filter(group=>!key||group.id===key).map(tokenGroup).join('')}
  function settings() {
    let k=0
    return `<div class="setting-browser" aria-label="Known Settings destinations">
      <div class="setting-links">${inventory.settings.map(group=>`<strong>${esc(group.section)}</strong>
        ${group.items.map(label=>`<button data-pref="${slug(label)}" aria-pressed="${k++===0}">${esc(label)} ${i('right',12)}</button>`).join('')}`).join('')}</div>
      <div id="pref-detail" aria-live="polite">${settingDetail('general')}</div></div>`
  }
  function settingDetail(id) {
    const item=inventory.settings.flatMap(g=>g.items).find(s=>slug(s)===id)||'General'
    return `<h3>${esc(item)}</h3>${item==='General'?`<span class="phase inventory">Current inventory</span>
      <dl class="pref-rows">${inventory.general.map(([topic,desc])=>`<div><dt>${esc(topic)}</dt><dd>${esc(desc)}</dd></div>`).join('')}</dl>`:
      `<span class="phase inventory">Navigation only</span><p>${esc(item)} is a Settings destination. The controls, defaults and recovery states inside this pane still need a design reference.</p>
       <p>Keep this entry in the inventory until its contents have been reviewed.</p>`}`
  }
  function widgets() {
    return `<div class="filter-row" role="group" aria-label="Filter widgets">${['All','Built-in','Agents','Custom'].map(key=>`<button data-filter="${key}" aria-pressed="${key==='All'}">${key}</button>`).join('')}</div>
    <div class="widget-library">${inventory.widgets.map(w=>`<section id="widget-${slug(w.name)}" data-category="${w.group}">
      <div class="row-title">${i(w.icon,19)}<h3>${esc(w.name)}</h3><span class="phase ${w.phase==='Selected layout'?'review':'inventory'}">${w.phase}</span></div>
      <p>${esc(w.coverage)}</p><p class="options-text">${esc(w.options)}</p>
      <a href="#/${w.route}">${w.phase==='Selected layout'?'Explore the component':'Related coverage'} ${i('arrow',15)}</a>
    </section>`).join('')}</div>`
  }
  function checklist() {
    let k=0
    return `<div class="review-list">
      <div class="row-title"><span id="check-status" role="status"></span><button data-clear>Clear checks</button></div>
      ${checks.map(([label,items])=>`<fieldset><legend>${esc(label)}</legend>${items.map(item=>`<label><input type="checkbox" data-check="${k++}"><span>${esc(item)}</span></label>`).join('')}</fieldset>`).join('')}
    </div>`
  }
  function iconGrid() {
    return `<div class="symbols">${[['left','Back'],['pin','Pin'],['x','Close'],['more','More'],['edit','Edit dashboard'],['gear','Settings'],['search','Search'],['window','New window'],['message','Quick Reply'],['hand','Review request'],['right','Open session'],['tasks','Task count']].map(([key,title])=>`<div>${i(key,21)}<span>${title}</span></div>`).join('')}</div>`
  }
  function block(directive, page) {
    const [key,param]=directive.split(' ')
    switch(key) {
      case 'demo': return `<section class="lab" data-demo="${esc(param)}" aria-label="Interactive example for ${esc(page.title)}"></section>`
      case 'start': return cards([
        ['foundations/layout','notch','Measure the top edge, hardware clearance and content insets.'],
        ['components','grid','Inspect components at 1× and try their states.'],
        ['patterns','path','Walk through a task request and the return journey.'],
        ['inventory','box','See widget and Settings coverage, including open decisions.']
      ])
      case 'catalogue':return catalogue()
      case 'meta':return componentMeta(page)
      case 'index':return list(param)
      case 'tokens':return tokenList(param)
      case 'settings':return settings()
      case 'widgets':return widgets()
      case 'checklist':return checklist()
      case 'icons':return iconGrid()
      case 'steps':return `<ol class="sequence">${journeys[param].map(([title,copy])=>`<li><strong>${esc(title)}</strong><span>${esc(copy)}</span></li>`).join('')}</ol>`
      default:throw Error('Unknown block '+key)
    }
  }
  // Small, explicit Markdown subset. Raw markup and remote resources are escaped.
  function render(source, page) {
    const blocks=source.trim().split(/\n\s*\n/), html=[]
    for(const raw of blocks) {
      const t=raw.trim(), lines=t.split('\n')
      if(t.startsWith('::')) html.push(block(t.slice(2).trim(),page))
      else if(t.startsWith('## ')) {
        const title=t.slice(3),id=slug(title)
        html.push(`<h2 id="${id}">${inline(title)} <a class="permalink" href="#/${page.path}:${id}" aria-label="Link to ${esc(title)}">${i('link',16)}</a></h2>`)
      }
      else if(t.startsWith('### '))html.push('<h3>'+inline(t.slice(4))+'</h3>')
      else if(t.startsWith('> '))html.push('<div class="note">'+i('book',19)+'<span>'+inline(t.slice(2))+'</span></div>')
      else if(/^(\d+\. |- )/.test(t)) {
        const tag=t.startsWith('- ')?'ul':'ol'
        html.push('<'+tag+'>'+lines.map(row=>'<li>'+inline(row.replace(/^(\d+\. |- )/,''))+'</li>').join('')+'</'+tag+'>')
      }
      else if(t.startsWith('|')) {
        const columns=row=>row.slice(1,-1).split('|').map(col=>inline(col.trim()))
        html.push(`<div class="table-box" tabindex="0" role="region" aria-label="${esc(page.label)} reference table"><table>
          <thead><tr>${columns(lines[0]).map(cell=>'<th scope="col">'+cell+'</th>').join('')}</tr></thead>
          <tbody>${lines.slice(2).map(row=>'<tr>'+columns(row).map((cell,k)=>k===0?'<th scope="row">'+cell+'</th>':'<td>'+cell+'</td>').join('')+'</tr>').join('')}</tbody>
        </table></div>`)
      }
      else html.push('<p>'+inline(t.replaceAll('\n',' '))+'</p>')
    }
    return html.join('')
  }
  function wireContent(main) {
    const boxes=[...main.querySelectorAll('[data-check]')]
    const key='atop-guide-checks-'+site.version
    function updateChecks() {
      if(!boxes.length)return
      const values=boxes.map(b=>b.checked)
      main.querySelector('#check-status').textContent=values.filter(Boolean).length+' of '+values.length+' checked'
      try {localStorage.setItem(key,JSON.stringify(values))}catch{}
    }
    if(boxes.length) {
      let values=[]
      try {values=JSON.parse(localStorage.getItem(key))||[]}catch{}
      boxes.forEach((box,n)=>{box.checked=Boolean(values[n]);box.addEventListener('change',updateChecks)})
      main.querySelector('[data-clear]').onclick=()=>{boxes.forEach(b=>b.checked=false);updateChecks()}
      updateChecks()
    }
    for(const btn of main.querySelectorAll('[data-filter]')) btn.onclick=()=>{
      for(const b of main.querySelectorAll('[data-filter]')) b.setAttribute('aria-pressed',b===btn)
      for(const card of main.querySelectorAll('[data-category]')) card.hidden=btn.dataset.filter!=='All'&&card.dataset.category!==btn.dataset.filter
    }
    for(const btn of main.querySelectorAll('[data-pref]')) btn.onclick=()=>{
      location.hash='#/inventory/settings:pref-'+btn.dataset.pref
    }
  }
  function jump(id) {
    if(id.startsWith('pref-')) {
      const btn=[...document.querySelectorAll('[data-pref]')].find(b=>b.dataset.pref===id.slice(5))
      if(btn) {
        document.querySelectorAll('[data-pref]').forEach(b=>b.setAttribute('aria-pressed',b===btn))
        document.getElementById('pref-detail').innerHTML=settingDetail(btn.dataset.pref)
        const detail=document.getElementById('pref-detail')
        if(detail.getBoundingClientRect().top>innerHeight-130||detail.getBoundingClientRect().top<0) detail.scrollIntoView({block:'start'})
        return
      }
    }
    const anchor=document.getElementById(id)
    if(anchor?.dataset.category&&anchor.hidden)document.querySelector('[data-filter="All"]').click()
    if(anchor)anchor.scrollIntoView({block:'start'})
  }
  return {render,wireContent,jump}
}
export {slug}
