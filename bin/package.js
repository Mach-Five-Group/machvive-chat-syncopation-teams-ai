#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs'
import { zipSync, strToU8 } from 'fflate'
import { PNG } from 'pngjs'

const pages = 'https://mach-five-group.github.io/machvive-chat-syncopation-teams-ai/'
const url = new URL(process.argv[2] || pages)
if (!url.pathname.endsWith('/')) url.pathname += '/'
const local = url.origin === 'https://localhost:53000'
if (url.protocol !== 'https:' || url.href !== url.origin + url.pathname || (local && url.pathname !== '/') || (!local && (url.port || url.hostname === 'localhost'))) {
  throw Error('Provide an HTTPS site URL such as https://chat.example.org')
}
const {version} = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)))
const manifest = {
  $schema: 'https://developer.microsoft.com/en-us/json-schemas/teams/v1.19/MicrosoftTeams.schema.json',
  manifestVersion: '1.19', version,
  id: process.env.TEAMS_APP_ID || (local ? 'd36218f5-f4a2-4647-862e-0385d8c41908' : '6a732f76-ac3d-469a-bd59-2818564bb441'),
  developer: {name:'Mach Five Group', websiteUrl:url.href,
    privacyUrl:url.href+'privacy.html', termsOfUseUrl:url.href+'terms.html'},
  name: {short:local ? 'Syncopation Dev' : 'Syncopation Chat',full:'Machvive Chat Syncopation for Teams'},
  description: {
    short:'Explore mock prescriber data with Territory CRM.',
    full:'Rank fictional prescribers by prescription volume, compare four-week trends and open profiles in a personal Teams tab. All data is simulated.'
  },
  icons: {color:'color.png', outline:'outline.png'},
  accentColor:'#42366a',
  devicePermissions:['media'],
  staticTabs:[{entityId:'chat-demo',name:'Chat',contentUrl:url.href+'?teams=1',
    websiteUrl:url.href,scopes:['personal']}],
  validDomains:[url.host]
}
function icon(size) {
  const png = new PNG({width:size,height:size})
  for (let i=0;i<size*size;i++) {
    const x = (i%size+0.5)*32/size-16
    const y = (Math.floor(i/size)+0.5)*32/size-16
    const wave = [2,8,12,6,2].some((h,j)=>Math.hypot(x-(j-2)*5,Math.max(0,Math.abs(y)-h))<=1.5)
    png.data.set(wave ? (size===32 ? [255,255,255,255] : [248,112,0,255]) : size===32 ? [0,0,0,0] : [66,54,106,255],4*i)
  }
  return PNG.sync.write(png)
}
const output = local ? 'syncopation-local.zip' : 'syncopation-teams.zip'
writeFileSync(output, zipSync({
  'manifest.json':strToU8(JSON.stringify(manifest,null,2)),
  'color.png':icon(192), 'outline.png':icon(32)
}))
console.log('Created', output, 'for', url.href)
