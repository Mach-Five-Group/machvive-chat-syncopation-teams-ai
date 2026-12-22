import { attachDictation } from './dictation.js'
import { productChart, productPrompt } from './chart.js'
import '@machfivetechchicago/machvive-chat-syncopation-ai'
import { marked } from 'marked'
import { hcps, prompts, answer, examples, helpText } from './territory.js'
import { css } from './style.js'

class TerritoryChat extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) {
      this.cleanupMic=attachDictation(this.shadowRoot.querySelector('machvive-chat-syncopation-prompt'),this.shadowRoot)
      return
    }
    const root = this.attachShadow({mode:'open'})
    const find = selector => root.querySelector(selector)
    root.innerHTML = `
      <style>${css}</style>
      <header><i aria-hidden="true"><svg width="22" height="22" viewBox="0 0 22 22"><path stroke="white" stroke-width="4" stroke-linecap="round" d="M4 17v-4M11 17V5M18 17V9"/></svg></i><strong>Territory CRM</strong><small>Mock data</small>
        <button id="reset">＋ New chat</button></header>
      <main>
        <section>
          <div class="scope"><b>Chicago North</b> · All products <span>Last 4 weeks</span></div>
          <div id="log" role="log" aria-label="Territory chat"></div>
          <div id="composer"></div>
        </section>
        <aside><div class="label">Prescriber profile</div><div id="profile"></div></aside>
      </main>
      <dialog><button id="close">Close</button><div id="mobile"></div></dialog>`
    const log = find('#log')
    const dialog = find('dialog')
    const profile = find('#profile')
    let selected, service
    function select(p) {
      selected = p
      const max = Math.max(p.trx,p.previous)
      profile.innerHTML = `
        <div class="avatar">${p.name.split(' ').map(n=>n[0]).join('')}</div>
        <h2>${p.name}</h2>${p.specialty}
        <hr><div class="label">Practice</div><b>${p.practice}</b><p>${p.area} · Chicago, IL</p>
        <hr><div class="label">Total prescriptions</div>
        <div class="metric">${p.trx} <b class="${p.change>0?'up':'down'}">${p.delta}</b></div>
        <div class="bar"><div style="width:${100*p.trx/max}%"></div></div>
        Last 4 weeks · ${p.trx}
        <div class="bar prior"><div style="width:${100*p.previous/max}%"></div></div>
        Prior 4 weeks · ${p.previous}
        <button class="ask products">${productPrompt}</button>
        <button class="ask">Summarize profile ↗</button>`
      log.querySelectorAll('a').forEach(a=>a.setAttribute('aria-current',String(a.hash==='#hcp-'+p.id)))
    }
    const reset = () => {
      this.cleanupMic?.()
      select(hcps[0])
      log.innerHTML = `<div class="start">
        <div class="label">Territory assistant</div>
        <h1>Explore your territory</h1>
        <p>Compare prescription volume across 12 HCPs in Chicago North.</p>
        ${prompts.map(q=>'<button class="suggest">'+q+'<span>↗</span></button>').join('')}
        </div>`
      find('#composer').innerHTML = `
        <machvive-chat-syncopation-services data-chat-state="enabled">
          <machvive-chat-syncopation-prompt placeholder="Ask about your territory…"></machvive-chat-syncopation-prompt>
        </machvive-chat-syncopation-services>`
      service = find('machvive-chat-syncopation-services')
      service.setAttribute('theme',this.hasAttribute('dark')?'dark':'light')
      // Preserve the component's accessible send/stop controls across icon themes.
      const composer = find('machvive-chat-syncopation-prompt').shadowRoot
      const controls = new CSSStyleSheet()
      controls.replaceSync('button.send[data-mode]{background:var(--purple);color:white;border-color:var(--purple)}button.send[data-mode]:hover{background:var(--orange);color:#171222;border-color:var(--orange)}button.send:focus-visible,textarea:focus-visible{outline-color:var(--accent)}button.send .mcs-icon{display:none!important}button.send:after{content:attr(aria-label);font:600 14px system-ui;padding:0 12px}textarea{max-height:3.5rem}')
      composer.adoptedStyleSheets = [...composer.adoptedStyleSheets,controls]
      this.cleanupMic=attachDictation(find('machvive-chat-syncopation-prompt'),root)
      const session = service
      service.registerTransport('territory',async function* (question) {
        const result = /products?\b/i.test(question) && /12\s*months?|year/i.test(question)
          ? 'product-chart:' + selected.id : answer(question, selected)
        await new Promise(resolve=>setTimeout(resolve,950))
        if (session === service && session.daemon.busy) yield result
      })
      let reply
      service.bus.on('record:added', record=>{
        if (session !== service) return
        find('.start')?.remove()
        const turn = document.createElement('div')
        if (record.role==='user') {
          turn.className='user'
          turn.textContent=record.text
        } else {
          reply=turn
          reply.className='reply'
          reply.innerHTML='<div class="waiting" role="status">Checking territory data…</div>'
        }
        log.append(turn)
        log.scrollTop=log.scrollHeight
      })
      service.bus.on('record:updated', record=>{
        if (session!==service || record.role!=='assistant' || record.status==='pending') return
        // Only the local fixture generator produces Markdown. User messages stay plain text.
        const chart = /^product-chart:(\d+)$/.exec(record.text)
        if (chart) reply.replaceChildren(productChart(hcps[Number(chart[1])]))
        else reply.innerHTML=record.text ? marked.parse(record.text) : 'Request stopped.'
        if (record.text===helpText) {
          for (const example of examples) {
            const choice=document.createElement('button')
            choice.className='suggest'
            choice.textContent=example
            reply.append(choice)
          }
        }
        reply.querySelectorAll('tbody td:last-child').forEach(td=>{
          td.className=td.textContent.includes('↑')?'up':'down'
        })
        reply.querySelectorAll('a').forEach(a=>a.setAttribute('aria-current',String(a.hash==='#hcp-'+selected.id)))
        log.scrollTop=Math.min(log.scrollHeight-log.clientHeight,reply.offsetTop-16)
      })
    }
    root.addEventListener('click',event=>{
      const node=event.target.closest('a,button')
      if (!node) return
      if (node.matches('a')) {
        event.preventDefault()
        select(hcps[Number(node.hash.slice(5))])
        if (getComputedStyle(find('aside')).display==='none') {
          find('#mobile').innerHTML=profile.innerHTML
          dialog.showModal()
        } else find('.products').scrollIntoView({block:'nearest'})
      } else if (node.id==='close') dialog.close()
      else if (node.id==='reset') reset()
      else if (node.matches('.ask')) {
        dialog.close()
        service.send(node.matches('.products') ? productPrompt : 'Summarize the profile for '+selected.name)
      } else if (node.matches('.suggest')) service.send(node.firstChild.textContent)
    })
    reset()
  }
  disconnectedCallback() { this.cleanupMic?.() }
  static observedAttributes=['dark']
  attributeChangedCallback() {
    this.shadowRoot?.querySelector('machvive-chat-syncopation-services')?.setAttribute('theme',this.hasAttribute('dark')?'dark':'light')
  }
}
if (!customElements.get('machvive-territory-chat')) customElements.define('machvive-territory-chat',TerritoryChat)
export { TerritoryChat }
