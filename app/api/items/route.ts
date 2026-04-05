import { connectDB } from '@/lib/db'
import Item from '@/lib/models/Item'
import { NextRequest } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    await connectDB()
    const items = await Item.find({}).sort({ type: 1, name: 1 }).lean()
    return Response.json({ items })
  } catch (error) {
    console.error('[API] GET /api/items:', error)
    return Response.json({ error: 'Erro interno' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const secret = request.headers.get('x-admin-secret')
  if (secret !== process.env.ADMIN_SECRET) {
    return Response.json({ error: 'Não autorizado' }, { status: 401 })
  }

  try {
    await connectDB()
    const body = await request.json()

    // Auto-generate slug if not provided
    if (!body.slug && body.name) {
      body.slug = body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
    }

    const item = await Item.create(body)
    return Response.json({ item }, { status: 201 })
  } catch (error: any) {
    if (error.code === 11000) {
      return Response.json({ error: 'Slug já existe' }, { status: 409 })
    }
    console.error('[API] POST /api/items:', error)
    return Response.json({ error: error.message ?? 'Erro interno' }, { status: 500 })
  }
}
