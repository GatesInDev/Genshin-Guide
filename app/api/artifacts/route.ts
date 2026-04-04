import { connectDB } from '@/lib/db'
import Artifact from '@/lib/models/Artifact'
import { NextRequest } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    await connectDB()
    const artifacts = await Artifact.find({}).sort({ name: 1 }).lean()
    return Response.json({ artifacts })
  } catch (error) {
    console.error('[API] GET /api/artifacts:', error)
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
    const artifact = await Artifact.create(body)
    return Response.json({ artifact }, { status: 201 })
  } catch (error) {
    console.error('[API] POST /api/artifacts:', error)
    return Response.json({ error: 'Erro ao criar artefato' }, { status: 500 })
  }
}
