import { connectDB } from '@/lib/db'
import Character from '@/lib/models/Character'
import { NextRequest } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    await connectDB()

    const { searchParams } = new URL(request.url)
    const element = searchParams.get('element')
    const rarity = searchParams.get('rarity')
    const weaponType = searchParams.get('weaponType')
    const q = searchParams.get('q')

    // Build filter
    const filter: Record<string, unknown> = {}
    if (element && element !== 'all') filter.element = element
    if (rarity && rarity !== 'all') filter.rarity = parseInt(rarity)
    if (weaponType && weaponType !== 'all') filter.weaponType = weaponType
    if (q) filter.name = { $regex: q, $options: 'i' }

    const characters = await Character.find(filter)
      .sort({ name: 1 })
      .select('slug name namePt element weaponType rarity thumbnail region')
      .lean()

    return Response.json({ characters })
  } catch (error) {
    console.error('[API] GET /api/characters:', error)
    return Response.json({ error: 'Erro interno / Internal error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  // Basic admin protection via secret header
  const secret = request.headers.get('x-admin-secret')
  if (secret !== process.env.ADMIN_SECRET) {
    return Response.json({ error: 'Não autorizado / Unauthorized' }, { status: 401 })
  }

  try {
    await connectDB()
    const body = await request.json()
    const character = await Character.create(body)
    return Response.json({ character }, { status: 201 })
  } catch (error) {
    console.error('[API] POST /api/characters:', error)
    return Response.json({ error: 'Erro ao criar personagem / Error creating character' }, { status: 500 })
  }
}
