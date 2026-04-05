import { connectDB } from '@/lib/db'
import Weapon from '@/lib/models/Weapon'
import { NextRequest } from 'next/server'

export const dynamic = 'force-dynamic'

export async function PUT(request: NextRequest, props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const secret = request.headers.get('x-admin-secret')
  if (secret !== process.env.ADMIN_SECRET) {
    return Response.json({ error: 'Não autorizado' }, { status: 401 })
  }

  try {
    await connectDB()
    const body = await request.json()
    const { slug } = params

    const weapon = await Weapon.findOneAndUpdate({ slug }, { $set: body }, { new: true })
    if (!weapon) return Response.json({ error: 'Arma não encontrada' }, { status: 404 })

    return Response.json({ weapon })
  } catch (error: any) {
    console.error(`[API] PUT /api/weapons/${params.slug}:`, error)
    return Response.json({ error: error.message ?? 'Erro interno' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const secret = request.headers.get('x-admin-secret')
  if (secret !== process.env.ADMIN_SECRET) {
    return Response.json({ error: 'Não autorizado' }, { status: 401 })
  }
  try {
    const { slug } = params
    await connectDB()
    const result = await Weapon.findOneAndDelete({ slug })
    if (!result) return Response.json({ error: 'Arma não encontrada' }, { status: 404 })
    return Response.json({ message: 'Deletado' })
  } catch (error) {
    console.error('[API] DELETE /api/weapons/[slug]:', error)
    return Response.json({ error: 'Erro interno' }, { status: 500 })
  }
}
