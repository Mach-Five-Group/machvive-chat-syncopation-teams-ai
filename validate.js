import {readFileSync} from 'node:fs'
import {unzipSync} from 'fflate'
import Ajv from 'ajv-draft-04'
import formats from 'ajv-formats'
import {PNG} from 'pngjs'
import assert from 'node:assert/strict'
const files = unzipSync(readFileSync(process.argv[2] || 'syncopation-teams.zip'))
const manifest = JSON.parse(new TextDecoder().decode(files['manifest.json']))
const schema = process.argv[3] ? JSON.parse(readFileSync(process.argv[3])) :
  await (await fetch('https://developer.microsoft.com/en-us/json-schemas/teams/v1.19/MicrosoftTeams.schema.json')).json()
const ajv = formats(new Ajv({strict:false,allErrors:true}))
assert(ajv.validate(schema, manifest), ajv.errorsText())
for (const [key,size] of [['color',192],['outline',32]]) {
  const image = PNG.sync.read(Buffer.from(files[manifest.icons[key]]))
  assert.deepEqual([image.width,image.height],[size,size])
}
console.log('Teams manifest and icon sizes passed')
