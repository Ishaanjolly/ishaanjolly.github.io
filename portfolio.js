const get = id => document.getElementById(id)
const root = document.documentElement
function theme(dark) {
  root.classList.toggle('dark', dark)
  get('mode').setAttribute('aria-pressed', String(dark))
}
let preferred = matchMedia('(prefers-color-scheme: dark)').matches
try { preferred = JSON.parse(localStorage.getItem('dark')) ?? preferred } catch {}
theme(preferred)
get('mode').onclick = () => {
  theme(!root.classList.contains('dark'))
  try { localStorage.setItem('dark', root.classList.contains('dark')) } catch {}
}
get('year').textContent = new Date().getFullYear()
function menu(open) {
  get('nav').classList.toggle('open', open)
  get('menu').setAttribute('aria-expanded', String(open))
}
get('menu').onclick = () => menu(!get('nav').classList.contains('open'))
document.addEventListener('click', e => { if (!e.target.closest('#menu')) menu(false) })
const dialog = document.querySelector('dialog')
const input = dialog.querySelector('input')
const entries = [...document.querySelectorAll('main section')].flatMap(section => {
  const heading = section.querySelector('h1,h2').textContent
  const articles = [...section.querySelectorAll('article')]
  return (articles.length ? articles : [section]).map((el,i) => {
    if (!el.id) el.id = section.id + '-' + (i+1)
    return {el, title: articles.length ? heading + ' · ' + el.querySelector('h3').textContent : heading}
  })
})
function search() {
  const q = input.value.trim().toLowerCase()
  const results = get('results')
  results.replaceChildren()
  for (const {el,title} of entries) {
    if (!(title+' '+el.textContent).toLowerCase().includes(q)) continue
    const link = document.createElement('a')
    link.textContent = title
    link.href = '#' + el.id
    link.onclick = e => {
      e.preventDefault()
      dialog.close()
      const match = q && [...el.querySelectorAll('details')].find(d => d.textContent.toLowerCase().includes(q))
      if (match) match.open = true
      const target = match || el
      target.tabIndex = -1
      target.focus({preventScroll:true})
      target.scrollIntoView()
    }
    results.append(link)
  }
  if (!results.children.length) results.textContent = 'No matches. Try another term.'
}
input.oninput = search
dialog.querySelector('form').onsubmit = e => {
  if (e.submitter?.tagName === 'BUTTON' && document.activeElement !== input) return
  e.preventDefault()
  get('results').querySelector('a')?.click()
}
get('search').onclick = () => { input.value = ''; search(); dialog.showModal(); input.focus() }
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') menu(false)
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    if (!dialog.open) get('search').click()
  }
})
