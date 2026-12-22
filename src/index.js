import { app } from '@microsoft/teams-js'
export { TerritoryChat } from './workspace.js'

let connection
class TeamsChat extends HTMLElement {
  connectedCallback() {
    if (!this.shadowRoot) {
      this.attachShadow({mode:'open'}).innerHTML = '<style>:host{display:block;height:100%}</style><machvive-territory-chat></machvive-territory-chat>'
    }
    const theme = name => {
      const dark = ['dark','contrast'].includes(name)
      this.toggleAttribute('dark',dark)
      this.shadowRoot.querySelector('machvive-territory-chat').toggleAttribute('dark',dark)
    }
    theme(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'default')
    if (this.hasAttribute('standalone') ||
        (window.parent===window && !new URLSearchParams(location.search).has('teams'))) return
    connection ??= app.initialize().then(()=>{
      app.registerOnThemeChangeHandler(name=>window.dispatchEvent(new CustomEvent('machvive-theme',{detail:name})))
    })
    this.onTheme=event=>theme(event.detail)
    window.addEventListener('machvive-theme',this.onTheme)
    connection.then(()=>app.getContext()).then(context=>theme(context.app.theme))
      .catch(error=>console.warn('Teams unavailable. Using browser theme.',error))
  }
  disconnectedCallback() {
    if (this.onTheme) window.removeEventListener('machvive-theme',this.onTheme)
  }
}
if (!customElements.get('machvive-teams-chat')) customElements.define('machvive-teams-chat',TeamsChat)
export { TeamsChat }
