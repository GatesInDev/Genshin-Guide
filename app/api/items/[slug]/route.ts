import { connectDB } from '@/lib/db'
import Item from '@/lib/models/Item'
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

    const item = await Item.findOneAndUpdate({ slug }, { $set: body }, { new: true })
    if (!item) return Response.json({ error: 'Item não encontrado' }, { status: 404 })

    return Response.json({ item })
  } catch (error: any) {
    console.error(`[API] PUT /api/items/${params.slug}:`, error)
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
    const result = await Item.findOneAndDelete({ slug })
    if (!result) return Response.json({ error: 'Item não encontrado' }, { status: 404 })
    return Response.json({ message: 'Deletado' })
  } catch (error) {
    console.error('[API] DELETE /api/items/[slug]:', error)
    return Response.json({ error: 'Erro interno' }, { status: 500 })
  }
}
