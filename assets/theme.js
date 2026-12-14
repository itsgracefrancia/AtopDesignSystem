// Only the guide appearance is stored. Product examples keep their original material.
;(() => {
  const modes=['system','light','dark']
  let mode='system'
  try{mode=localStorage.getItem('atop-guide-theme')||mode}catch{}
  if(!modes.includes(mode))mode='system'
  const media=matchMedia('(prefers-color-scheme: dark)')
  function apply(){
    const html=document.documentElement
    html.dataset.mode=mode
    html.dataset.theme=mode==='system'?(media.matches?'dark':'light'):mode
    document.dispatchEvent(new Event('appearance'))
  }
  apply()
  media.addEventListener('change',apply)
  document.addEventListener('click',e=>{
    if(!e.target.closest('#theme-toggle'))return
    mode=modes[(modes.indexOf(mode)+1)%modes.length]
    try{localStorage.setItem('atop-guide-theme',mode)}catch{}
    apply()
  })
})()
