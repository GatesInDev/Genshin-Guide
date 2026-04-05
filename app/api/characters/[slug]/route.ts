import { connectDB } from '@/lib/db'
import Character from '@/lib/models/Character'
import { NextRequest } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET(_req: NextRequest, ctx: RouteContext<'/api/characters/[slug]'>) {
  const { slug } = await ctx.params
  try {
    await connectDB()
    const character = await Character.findOne({ slug }).lean()
    if (!character) {
      return Response.json({ error: 'Personagem não encontrado / Character not found' }, { status: 404 })
    }
    return Response.json({ character })
  } catch (error) {
    console.error('[API] GET /api/characters/[slug]:', error)
    return Response.json({ error: 'Erro interno / Internal error' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, ctx: RouteContext<'/api/characters/[slug]'>) {
  const secret = request.headers.get('x-admin-secret')
  if (secret !== process.env.ADMIN_SECRET) {
    return Response.json({ error: 'Não autorizado / Unauthorized' }, { status: 401 })
  }

  const { slug } = await ctx.params
  try {
    await connectDB()
    const body = await request.json()
    // Use $set for safe partial update — preserves fields not included in body
    const character = await Character.findOneAndUpdate(
      { slug },
      { $set: body },
      { new: true, runValidators: true }
    ).lean()
    if (!character) {
      return Response.json({ error: 'Personagem não encontrado / Character not found' }, { status: 404 })
    }
    return Response.json({ character })
  } catch (error) {
    console.error('[API] PUT /api/characters/[slug]:', error)
    return Response.json({ error: 'Erro interno / Internal error' }, { status: 500 })
  }
}


export async function DELETE(request: NextRequest, ctx: RouteContext<'/api/characters/[slug]'>) {
  const secret = request.headers.get('x-admin-secret')
  if (secret !== process.env.ADMIN_SECRET) {
    return Response.json({ error: 'Não autorizado / Unauthorized' }, { status: 401 })
  }

  const { slug } = await ctx.params
  try {
    await connectDB()
    await Character.findOneAndDelete({ slug })
    return Response.json({ message: 'Deletado / Deleted' })
  } catch (error) {
    console.error('[API] DELETE /api/characters/[slug]:', error)
    return Response.json({ error: 'Erro interno / Internal error' }, { status: 500 })
  }
}
