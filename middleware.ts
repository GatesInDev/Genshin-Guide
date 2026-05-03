import { NextRequest, NextResponse } from 'next/server'

export function middleware(request: NextRequest) {
  const adminSecret = process.env.ADMIN_SECRET
  if (!adminSecret) return NextResponse.next()

  const authHeader = request.headers.get('authorization')
  if (authHeader?.startsWith('Basic ')) {
    try {
      const credentials = atob(authHeader.slice(6))
      const password = credentials.slice(credentials.indexOf(':') + 1)
      if (password === adminSecret) return NextResponse.next()
    } catch {}
  }

  return new NextResponse('Admin access required', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Teyvat Archive Admin"' },
  })
}

export const config = {
  matcher: ['/admin', '/admin/:path*'],
}
