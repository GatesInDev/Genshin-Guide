import { connectDB } from '@/lib/db'
import Mob from '@/lib/models/Mob'
import { NextRequest } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    await connectDB()
    const mobs = await Mob.find({}).sort({ type: 1, name: 1 }).lean()
    return Response.json({ mobs })
  } catch (error) {
    console.error('[API] GET /api/mobs:', error)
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

    if (!body.slug && body.name) {
      body.slug = body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
    }

    const mob = await Mob.create(body)
    return Response.json({ mob }, { status: 201 })
  } catch (error: any) {
    if (error.code === 11000) {
      return Response.json({ error: 'Slug já existe' }, { status: 409 })
    }
    console.error('[API] POST /api/mobs:', error)
    return Response.json({ error: error.message ?? 'Erro interno' }, { status: 500 })
  }
}
