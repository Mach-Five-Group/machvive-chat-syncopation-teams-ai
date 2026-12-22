import { readFileSync } from 'node:fs'
const headers = {
  'Content-Security-Policy': readFileSync('public/_headers','utf8').split('Policy: ')[1].trim()
}
export default { base: './', server: { headers, fs: { deny: ['.env', '.env.*', '*.{crt,pem,key}', '**/.git/**', '**/.local-https/**'] } }, preview: { headers } }
