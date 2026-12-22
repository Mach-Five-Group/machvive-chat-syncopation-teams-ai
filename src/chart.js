export const productPrompt = 'Show me TRx by product for the last 12 months'

const products = ['Product A', 'Product B', 'Product C']

// Stable fictional volumes for each prescriber and calendar month.
function historyFor(person) {
  const now = new Date()
  return Array.from({length:12}, (_, i) => {
    const date = new Date(now.getFullYear(), now.getMonth()-12+i, 1)
    const t = date.getFullYear()*12 + date.getMonth()
    const phase = t*.57 + person.id*1.4
    const total = person.trx * (1 + .08*Math.sin(phase) + .04*Math.cos(t*2))
    const shares = [.44+.08*Math.sin(phase*1.6), .34+.055*Math.cos(phase*1.3)]
    shares.push(1-shares[0]-shares[1])
    return {
      month:date.toLocaleDateString('en-US',{month:'short'}),
      label:date.toLocaleDateString('en-US',{month:'short',year:'numeric'}),
      values:shares.map(s=>Math.round(total*s))
    }
  })
}

export function productChart(person) {
  const months = historyFor(person)
  const step = Math.ceil(Math.max(...months.flatMap(m=>m.values))/100)*25
  const x = i => 40+i*47
  const y = value => 202-value/step*45
  const figure = document.createElement('figure')
  figure.className='trend'
  figure.innerHTML = `
    <figcaption><h3>TRx by product · ${person.name}</h3>
      <p>${months[0].label} – ${months[11].label} · Monthly prescriptions</p></figcaption>
    <div class="legend">${products.map((name,k)=>'<span class="series'+k+'">'+name+'</span>').join('')}</div>
    <svg viewBox="0 0 580 238" role="img" aria-label="Monthly prescription trends for ${person.name}. Use the month slider below to inspect values.">
      ${[0,1,2,3,4].map(j=>`<path d="M40 ${y(j*step)}H557" stroke="var(--line)"/>
        <text x="31" y="${y(j*step)+5}" text-anchor="end">${j*step}</text>`).join('')}
      ${months.map((m,i)=>`<text x="${x(i)}" y="228" text-anchor="middle">${m.month}</text>`).join('')}
      <line y1="16" y2="202" stroke="currentColor" stroke-dasharray="4 4"/>
      ${products.map((name,k)=>`<g class="series${k}" fill="var(--series)" stroke="var(--series)">
        <polyline points="${months.map((m,i)=>x(i)+','+y(m.values[k])).join(' ')}" fill="none" stroke-width="3.5" stroke-linejoin="round" stroke-dasharray="${['none','10 4','3 4'][k]}"/>
        ${months.map((m,i)=>`<circle cx="${x(i)}" cy="${y(m.values[k])}" r="3.5"/>`).join('')}
      </g>`).join('')}
    </svg>
    <input type="range" min="0" max="11" value="11" aria-label="Inspect month for ${person.name}">
    <output></output>`
  const slider=figure.querySelector('input')
  const guide=figure.querySelector('line')
  const svg=figure.querySelector('svg')
  function inspect(i) {
    const m=months[i]
    slider.value=i
    slider.setAttribute('aria-valuetext',m.label)
    guide.setAttribute('x1',x(i))
    guide.setAttribute('x2',x(i))
    figure.querySelector('output').innerHTML='<b>'+m.label+'</b>'+m.values.map((v,k)=>
      '<span class="series'+k+'">'+products[k]+' <b>'+v+'</b></span>').join('')
  }
  slider.oninput=()=>inspect(slider.valueAsNumber)
  svg.onpointermove=svg.onpointerdown=e=>{
    const box=svg.getBoundingClientRect()
    inspect(Math.max(0,Math.min(11,Math.round(((e.clientX-box.left)*580/box.width-40)/47))))
  }
  inspect(11)
  return figure
}
