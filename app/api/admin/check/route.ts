import { NextRequest } from 'next/server'

export const dynamic = 'force-dynamic'

// Simple endpoint to validate admin secret without exposing the value
export async function GET(request: NextRequest) {
  const secret = request.headers.get('x-admin-secret')
  if (!secret || secret !== process.env.ADMIN_SECRET) {
    return Response.json({ error: 'Não autorizado' }, { status: 401 })
  }
  return Response.json({ ok: true })
}
