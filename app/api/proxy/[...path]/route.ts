import { NextRequest, NextResponse } from 'next/server'

const BACKEND_BASE = 'https://api.monitor.raytech.cloud'

async function handleProxy(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params
  const subpath = path.join('/')
  const url = new URL(req.url)
  const targetUrl = `${BACKEND_BASE}/${subpath}${url.search}`

  const headers = new Headers()
  req.headers.forEach((val, key) => {
    const lower = key.toLowerCase()
    if (!['host', 'connection', 'content-length'].includes(lower)) {
      headers.set(key, val)
    }
  })

  // Ensure origin is acceptable to backend CORS
  headers.set('Origin', 'https://monitor.raytech.cloud')
  headers.set('Host', 'api.monitor.raytech.cloud')

  let body: BodyInit | undefined = undefined
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    try {
      body = await req.arrayBuffer()
    } catch {}
  }

  try {
    const res = await fetch(targetUrl, {
      method: req.method,
      headers,
      body,
      redirect: 'manual',
    })

    const responseHeaders = new Headers()
    res.headers.forEach((val, key) => {
      const lower = key.toLowerCase()
      if (lower === 'set-cookie') {
        const isLocalHttp = req.nextUrl.protocol === 'http:'
          && ['localhost', '127.0.0.1'].includes(req.nextUrl.hostname)
        let sanitized = val.replace(/Domain=[^;]+;?/gi, '')
        if (isLocalHttp) sanitized = sanitized.replace(/Secure;?/gi, '')
        responseHeaders.append('Set-Cookie', sanitized)
      } else if (!['content-encoding', 'content-length'].includes(lower)) {
        responseHeaders.set(key, val)
      }
    })

    const data = await res.arrayBuffer()
    return new NextResponse(data, {
      status: res.status,
      statusText: res.statusText,
      headers: responseHeaders,
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Proxy connection error'
    return NextResponse.json({ detail: message }, { status: 502 })
  }
}

export const GET = handleProxy
export const POST = handleProxy
export const PATCH = handleProxy
export const DELETE = handleProxy
export const PUT = handleProxy
export const OPTIONS = handleProxy
