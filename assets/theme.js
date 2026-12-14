(() => {
  let mode = 'system'
  try { mode = localStorage.getItem('atop-guide-theme') || mode } catch {}
  if (!['system', 'dark', 'light'].includes(mode)) mode = 'system'
  const media = matchMedia('(prefers-color-scheme: dark)')
  const update = () => {
    const html = document.documentElement
    html.dataset.mode = mode
    html.dataset.theme = mode === 'system' ? (media.matches ? 'dark' : 'light') : mode
    document.querySelectorAll('[data-theme-mode]').forEach(button =>
      button.setAttribute('aria-pressed', button.dataset.themeMode === mode))
  }
  update()
  media.addEventListener('change', update)
  document.addEventListener('DOMContentLoaded', () => {
    update()
    document.getElementById('theme').addEventListener('click', event => {
      const next = event.target.closest('[data-theme-mode]')?.dataset.themeMode
      if (!next) return
      mode = next
      try { localStorage.setItem('atop-guide-theme', mode) } catch {}
      update()
    })
  })
})()
