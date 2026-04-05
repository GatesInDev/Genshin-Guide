import { connectDB } from '@/lib/db'
import Mob from '@/lib/models/Mob'
import { NextRequest } from 'next/server'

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

    const mob = await Mob.findOneAndUpdate({ slug }, { $set: body }, { new: true })
    if (!mob) return Response.json({ error: 'Mob não encontrado' }, { status: 404 })

    return Response.json({ mob })
  } catch (error: any) {
    console.error(`[API] PUT /api/mobs/${params.slug}:`, error)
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
    await connectDB()
    const { slug } = params

    const mob = await Mob.findOneAndDelete({ slug })
    if (!mob) return Response.json({ error: 'Mob não encontrado' }, { status: 404 })

    return Response.json({ success: true, mob })
  } catch (error: any) {
    console.error(`[API] DELETE /api/mobs/${params.slug}:`, error)
    return Response.json({ error: error.message ?? 'Erro interno' }, { status: 500 })
  }
}
