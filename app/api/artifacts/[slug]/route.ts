import { connectDB } from '@/lib/db'
import Artifact from '@/lib/models/Artifact'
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

    const artifact = await Artifact.findOneAndUpdate({ slug }, { $set: body }, { new: true })
    if (!artifact) return Response.json({ error: 'Artefato não encontrado' }, { status: 404 })

    return Response.json({ artifact })
  } catch (error: any) {
    console.error(`[API] PUT /api/artifacts/${params.slug}:`, error)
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
    const result = await Artifact.findOneAndDelete({ slug })
    if (!result) return Response.json({ error: 'Artefato não encontrado' }, { status: 404 })
    return Response.json({ message: 'Deletado' })
  } catch (error) {
    console.error('[API] DELETE /api/artifacts/[slug]:', error)
    return Response.json({ error: 'Erro interno' }, { status: 500 })
  }
}
