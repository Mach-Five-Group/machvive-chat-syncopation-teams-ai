import { get } from 'node:https'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { preview } from 'vite'

const dir = '.local-https'
const key = dir + '/localhost.key'
const cert = dir + '/localhost.pem'
mkdirSync(dir, { recursive: true, mode: 0o700 })
if (!existsSync(key) && !existsSync(cert)) {
  execFileSync('openssl', [
    'req','-x509','-newkey','rsa:2048','-nodes','-sha256','-days','90',
    '-subj','/CN=localhost/O=Syncopation Teams Development',
    '-addext','subjectAltName=DNS:localhost',
    '-addext','basicConstraints=critical,CA:FALSE',
    '-addext','keyUsage=critical,digitalSignature,keyEncipherment',
    '-addext','extendedKeyUsage=serverAuth','-keyout',key,'-out',cert
  ], {stdio:'pipe'})
  console.log('New certificate. Trust .local-https/localhost.pem for localhost SSL before opening Teams.')
}
const origin = 'https://localhost:53000/'
const ca = readFileSync(cert)

// Only reuse a listener with this checkout's certificate and current build.
function servingCurrentBuild() {
  const expected = readFileSync('dist/index.html')
  return new Promise(resolve => {
    const request = get(origin, {ca, agent:false}, response => {
      const chunks = []
      response.on('data', chunk => chunks.push(chunk))
      response.on('error', () => resolve(false))
      response.on('end', () => resolve(response.statusCode === 200 &&
        expected.equals(Buffer.concat(chunks))))
    })
    request.setTimeout(2000, () => request.destroy())
    request.on('error', () => resolve(false))
  })
}

if (await servingCurrentBuild()) {
  console.log('Syncopation Dev is already serving this build at', origin)
  console.log('Refresh Teams. The original server is still running.')
} else {
  const server = await preview({ preview: {
    host:'localhost', port:53000, strictPort:true,
    https:{key:readFileSync(key),cert:ca}
  }})
  server.printUrls()
}
