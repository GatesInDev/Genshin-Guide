import { connectDB } from '@/lib/db'
import Weapon from '@/lib/models/Weapon'
import { NextRequest } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    await connectDB()
    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type')
    const rarity = searchParams.get('rarity')
    const filter: Record<string, unknown> = {}
    if (type && type !== 'all') filter.type = type
    if (rarity && rarity !== 'all') filter.rarity = parseInt(rarity)
    const weapons = await Weapon.find(filter).sort({ rarity: -1, name: 1 }).lean()
    return Response.json({ weapons })
  } catch (error) {
    console.error('[API] GET /api/weapons:', error)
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
    if (!body.slug) body.slug = body.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
    const weapon = await Weapon.create(body)
    return Response.json({ weapon }, { status: 201 })
  } catch (error: any) {
    console.error('[API] POST /api/weapons:', error)
    if (error.code === 11000) return Response.json({ error: 'Arma com este slug já existe' }, { status: 409 })
    return Response.json({ error: 'Erro ao criar arma' }, { status: 500 })
  }
}
