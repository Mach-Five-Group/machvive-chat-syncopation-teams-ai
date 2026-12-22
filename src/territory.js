export const prompts = [
  'Show me the top 10 HCPs in my territory for all products',
  'Which prescribers had the fastest growth?',
  'Show me HCPs with declining TRx'
]

export const hcps = [
  ['Maya Chen', 'Internal medicine', 'Lakeside Medical Group', 'Lincoln Park', 842, 752],
  ['Julian Brooks', 'Cardiology', 'Northline Heart Center', 'Uptown', 791, 834],
  ['Amara Patel', 'Family medicine', 'Juniper Family Health', 'Lakeview', 736, 687],
  ['Elias Rivera', 'Endocrinology', 'Prairie Care Clinic', 'Ravenswood', 685, 551],
  ['Naomi Ellis', 'Internal medicine', 'Harbor Health', 'Rogers Park', 624, 642],
  ['Owen Park', 'Family medicine', 'Willow Medical Group', 'Edgewater', 589, 564],
  ['Sofia Martins', 'Cardiology', 'Northline Heart Center', 'Uptown', 527, 590],
  ['Andre Lewis', 'Internal medicine', 'Lakeside Medical Group', 'Lincoln Park', 462, 397],
  ['Nina Shah', 'Endocrinology', 'Prairie Care Clinic', 'Ravenswood', 417, 425],
  ['Theo Davis', 'Family medicine', 'Harbor Health', 'Rogers Park', 389, 354],
  ['Grace Kim', 'Cardiology', 'Willow Medical Group', 'Edgewater', 321, 301],
  ['James Reed', 'Internal medicine', 'Juniper Family Health', 'Lakeview', 278, 310]
].map(([name, specialty, practice, area, trx, previous], id) => {
  const change = (trx / previous - 1) * 100
  const delta = (change > 0 ? '↑ +' : '↓ −') + Math.abs(change).toFixed(1) + '%'
  return {id, name, specialty, practice, area, trx, previous, change, delta}
})

export const examples = ['top 10 HCPs', 'fastest growth', 'declining TRx', 'selected profile']
export const helpText = 'Choose one example or type a question about your territory.'

export function answer(question, selected) {
  const text = question.toLowerCase().replaceAll('*','').trim()
  // Earlier demos suggested a single comma-separated line. Use its first
  // example when the entire list is pasted back into the composer.
  const q = examples.every(example => text.includes(example.toLowerCase()))
    ? examples[0].toLowerCase() : text
  const profile = hcps.find(p => q.includes(p.name.toLowerCase())) || selected
  if (/profile|selected|details|practice/.test(q) || q.includes(profile.name.toLowerCase())) {
    return '**[' + profile.name + '](#hcp-' + profile.id + ')** · ' + profile.specialty +
      '\n\n' + profile.practice + ', ' + profile.area + '. **' + profile.trx + ' TRx** in the last 4 weeks, compared with ' +
      profile.previous + ' in the prior 4 weeks (' + profile.delta + ').'
  }
  const declining = /declin|down|decreas|negative/.test(q)
  const growth = /growth|increas|positive|growing/.test(q)
  if (!declining && !growth && !/top|hcp|prescriber|trx|products|territory/.test(q)) {
    return helpText
  }
  const rows = declining ? hcps.filter(p=>p.change<0).sort((a,b)=>a.change-b.change)
    : growth ? hcps.filter(p=>p.change>0).sort((a,b)=>b.change-a.change)
    : [...hcps].sort((a,b)=>b.trx-a.trx).slice(0,10)
  return [
    '### ' + (declining ? 'Declining TRx' : growth ? 'Fastest growth' : 'Top 10 HCPs by TRx'),
    'All products · Last 4 weeks vs. prior 4 weeks', '',
    '| Prescriber | TRx | TRx Change |','|:---|---:|---:|',
    ...rows.map(p=>'| ['+p.name+'](#hcp-'+p.id+') | '+p.trx+' | '+p.delta+' |')
  ].join('\n')
}
