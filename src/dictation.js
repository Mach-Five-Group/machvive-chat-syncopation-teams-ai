// Keep voice on its own Machvive bus: its default prompt:fill replaces the
// entire draft and its standard composer actions use hold-to-talk.
export function attachDictation(prompt, root) {
  const ui = prompt.shadowRoot
  const supported = window.isSecureContext && (window.SpeechRecognition || window.webkitSpeechRecognition)
    && document.permissionsPolicy?.allowsFeature('microphone') !== false
    && document.featurePolicy?.allowsFeature('microphone') !== false
  const help = 'Dictate in English. Your browser may process audio online. Use fictional data only.'
  const unavailable = 'Dictation unavailable in this host. Type your message instead.'
  const styles = new CSSStyleSheet()
  styles.replaceSync(`
    .actions .spacer{order:-1;min-width:0}
    .action-cluster{display:flex;align-items:center;gap:8px;min-width:0}
    .actions button[data-action=dictate]{width:38px;height:38px;flex:none;border-radius:50%;color:var(--accent);background:var(--tint);padding:7px}
    .actions button[data-action=dictate]:hover{box-shadow:inset 0 0 0 2px var(--accent)}
    .actions button[data-action=dictate][aria-pressed=true]{background:var(--orange);color:#171222;animation:pulse 1.4s infinite}
    @keyframes pulse{50%{box-shadow:0 0 0 5px #f8700033}}
    @media(prefers-reduced-motion:reduce){.actions button[data-action=dictate]{animation:none!important}}
    .actions button:disabled{opacity:.55;cursor:not-allowed}
    .dictation-note{font:12px/1.3 system-ui;color:var(--muted);text-align:right;white-space:normal}
  `)
  ui.adoptedStyleSheets=[...ui.adoptedStyleSheets,styles]
  let active
  function show(text='', listening=false) {
    const button=ui.querySelector('[data-action=dictate]')
    button.setAttribute('aria-pressed',String(listening))
    button.title=!supported ? unavailable : listening ? 'Stop dictation' : help
    ui.querySelector('.dictation-note').textContent=text
  }
  function finish(message='') {
    if (!active) return
    const {voice,observer,host}=active
    clearTimeout(active.timer)
    active=null
    observer.disconnect()
    voice.stop()
    host.remove()
    show(message || 'Audio may be processed online.')
  }
  function toggle() {
    if (active) {
      // SpeechRecognition.stop may still deliver a final result. Only accept
      // it while this draft remains untouched and no new session has begun.
      if (active.timer) finish()
      else {
        active.timer=setTimeout(()=>finish(),1200)
        active.voice.stop()
        show('Finishing…')
        return
      }
    }
    if (!supported) return
    const field=ui.querySelector('textarea')
    const prefix=field.value.trimEnd()
    const host=document.createElement('machvive-chat-syncopation-services')
    host.style.display='none'
    host.setAttribute('data-chat-state','enabled')
    const voice=document.createElement('machvive-chat-syncopation-voice')
    voice.lang='en-US'
    host.append(voice)
    root.append(host)
    voice.addEventListener('voice-transcript',event=>{
      if (active?.voice!==voice) return
      const words=event.detail.text.trim()
      if (!words) return
      prompt.fill([prefix,words].filter(Boolean).join(' '),{send:false})
    })
    // Machvive 1.0.1 reflects end and permission errors in its own controls.
    function sync() {
      if (active?.voice!==voice) return
      const mic=voice.shadowRoot.querySelector('.mic')
      const note=voice.shadowRoot.querySelector('.note').textContent
      if (note.startsWith('microphone:')) {
        const error=note.slice(11).trim()
        finish(error.includes('not-allowed') ? 'Mic blocked. Check site or Teams permissions.'
          : error==='no-speech' ? 'No speech detected. Try again.' : 'Dictation unavailable ('+error+').')
      } else if (mic.getAttribute('aria-pressed')==='false') {
        if (!active.timer) finish()
      }
      else show('Listening…',true)
    }
    const observer=new MutationObserver(sync)
    active={voice,observer,host}
    // Let voice finish its async service discovery and initial render.
    queueMicrotask(()=>queueMicrotask(()=>{
      if (active?.voice!==voice || !prompt.isConnected) return
      observer.observe(voice.shadowRoot,{subtree:true,attributes:true,childList:true})
      try {
        voice.start()
        if (voice.shadowRoot.querySelector('.mic').getAttribute('aria-pressed')!=='true') {
          finish('Unable to start dictation.')
        } else sync()
      } catch { finish('Unable to start dictation.') }
    }))
  }
  prompt.registerAction('dictate',{label:'Dictation',run:toggle})
  function decorate() {
    const button=ui.querySelector('[data-action=dictate]')
    if (!button || button.querySelector('svg')) return
    button.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M9 22h6"/></svg>'
    button.disabled=!supported
    button.insertAdjacentHTML('beforebegin','<span class="dictation-note" role="status"></span>')
    show(supported?'Audio may be processed online.':'Mic unavailable')
  }
  decorate()
  const render=new MutationObserver(decorate)
  render.observe(ui,{childList:true,subtree:true})
  ui.addEventListener('input',()=>finish())
  ui.addEventListener('keydown',e=>{if(e.key==='Escape') finish()})
  prompt.addEventListener('prompt-submit',()=>finish())
  const hide=()=>{if(document.hidden) finish()}
  document.addEventListener('visibilitychange',hide)
  return ()=>{
    finish()
    render.disconnect()
    document.removeEventListener('visibilitychange',hide)
  }
}
