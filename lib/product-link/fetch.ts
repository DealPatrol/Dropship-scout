// lib/product-link/fetch.ts
// Server-only page fetch for the product link checker. Only public http(s) hosts on ports 80/443, each hop's
// DNS answer is checked and the socket is pinned to that exact address (no private networks, no DNS rebinding),
// at most 3 redirects, 8 seconds, and 2.5 MB.
import { lookup } from 'node:dns/promises'
import http from 'node:http'
import https from 'node:https'
import { isIP, type LookupFunction } from 'node:net'

export class ProductLinkError extends Error {}

const MAX_BYTES = 2_500_000
const TIMEOUT_MS = 8_000
const USER_AGENT = 'Mozilla/5.0 (compatible; DropshipScoutLinkChecker/1.0; +https://getdropshipscout.com/tools/product-link-checker)'

export function assertPublicUrl(raw: string): URL {
  let url: URL
  try {
    url = new URL(raw.trim())
  } catch {
    throw new ProductLinkError('Paste a full product link that starts with https://.')
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new ProductLinkError('Only http and https links can be read.')
  if (url.username || url.password) throw new ProductLinkError('Links with a username or password are blocked.')
  if (url.port && url.port !== '80' && url.port !== '443') throw new ProductLinkError('Links with a custom port are blocked.')
  const host = url.hostname.toLowerCase().replace(/\.$/, '').replace(/^\[|\]$/g, '')
  if (!host || host === 'localhost' || /\.(local|internal|localhost|lan|home|corp)$/.test(host) || !host.includes('.')) {
    throw new ProductLinkError('That host is blocked.')
  }
  if (isIP(host) && isPrivateAddress(host)) throw new ProductLinkError('That host is blocked.')
  return url
}

export function isPrivateAddress(address: string): boolean {
  const ip = address.toLowerCase()
  if (isIP(ip) === 4) {
    const [a, b] = ip.split('.').map(Number)
    return a === 0 || a === 10 || a === 127 || (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 192 && b === 0) || (a === 198 && (b === 18 || b === 19)) || a >= 224
  }
  if (isIP(ip) === 6) {
    if (ip === '::' || ip === '::1') return true
    if (ip.startsWith('::ffff:')) return isPrivateAddress(ip.slice(7))
    return /^(fc|fd|fe8|fe9|fea|feb|ff)/.test(ip) || ip.startsWith('64:ff9b:') || ip.startsWith('2001:db8')
  }
  return true
}

async function publicAddress(hostname: string): Promise<{ address: string; family: number }> {
  const host = hostname.replace(/^\[|\]$/g, '')
  if (isIP(host)) {
    if (isPrivateAddress(host)) throw new ProductLinkError('That host is blocked.')
    return { address: host, family: isIP(host) }
  }
  const answers = await lookup(host, { all: true }).catch(() => [])
  if (!answers.length) throw new ProductLinkError('That website could not be found.')
  if (answers.some(a => isPrivateAddress(a.address))) throw new ProductLinkError('That host is blocked.')
  return answers[0]
}

type Raw = { status: number; headers: http.IncomingHttpHeaders; body: string }

function requestOnce(url: URL, address: string, family: number, remainingMs: number, accept: string): Promise<Raw> {
  const pinned: LookupFunction = (_host, options, callback) => {
    if (options && typeof options === 'object' && options.all) callback(null, [{ address, family }])
    else callback(null, address, family)
  }
  const client = url.protocol === 'https:' ? https : http
  return new Promise((resolve, reject) => {
    const req = client.request(
      url,
      { method: 'GET', lookup: pinned, timeout: remainingMs, headers: { 'User-Agent': USER_AGENT, Accept: accept, 'Accept-Language': 'en-US,en;q=0.8' } },
      res => {
        const status = res.statusCode ?? 0
        if (status >= 300 && status < 400) {
          res.resume()
          resolve({ status, headers: res.headers, body: '' })
          return
        }
        let size = 0
        const chunks: Buffer[] = []
        res.on('data', (chunk: Buffer) => {
          size += chunk.length
          if (size > MAX_BYTES) {
            res.destroy()
            resolve({ status, headers: res.headers, body: Buffer.concat(chunks).toString('utf8') })
            return
          }
          chunks.push(chunk)
        })
        res.on('end', () => resolve({ status, headers: res.headers, body: Buffer.concat(chunks).toString('utf8') }))
        res.on('error', reject)
      },
    )
    req.on('timeout', () => req.destroy(new ProductLinkError('The store took too long to answer.')))
    req.on('error', reject)
    req.end()
  })
}

/** Fetch a public page. Returns the final URL and text body. Throws ProductLinkError with a plain message. */
export async function fetchPublicPage(rawUrl: string, accept = 'text/html,application/xhtml+xml'): Promise<{ url: string; status: number; contentType: string; body: string }> {
  let current = assertPublicUrl(rawUrl)
  const deadline = Date.now() + TIMEOUT_MS
  for (let hop = 0; hop <= 3; hop += 1) {
    const { address, family } = await publicAddress(current.hostname)
    const remaining = deadline - Date.now()
    if (remaining <= 0) throw new ProductLinkError('The store took too long to answer.')
    let res: Raw
    try {
      res = await requestOnce(current, address, family, remaining, accept)
    } catch (error) {
      if (error instanceof ProductLinkError) throw error
      throw new ProductLinkError('Could not reach that store.')
    }
    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.location
      if (!location) throw new ProductLinkError('The store redirected without a destination.')
      current = assertPublicUrl(new URL(location, current).toString())
      continue
    }
    return { url: current.toString(), status: res.status, contentType: String(res.headers['content-type'] || ''), body: res.body }
  }
  throw new ProductLinkError('The store redirected too many times.')
}
