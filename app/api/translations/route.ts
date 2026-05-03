import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import Translation from '@/lib/models/Translation'
import type { EntityType } from '@/lib/models/Translation'

export const dynamic = 'force-dynamic'

// GET /api/translations?entityType=character&slug=hu-tao&locale=pt
// Returns the fields object for a specific entity+locale translation
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const entityType = searchParams.get('entityType') as EntityType
  const slug = searchParams.get('slug')
  const locale = searchParams.get('locale')

  if (!entityType || !slug || !locale) {
    return NextResponse.json({ error: 'entityType, slug e locale são obrigatórios' }, { status: 400 })
  }

  try {
    await connectDB()
    const t = await Translation.findOne({ entityType, slug, locale }).lean()
    return NextResponse.json({ fields: t?.fields ?? {} })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

// POST /api/translations — upsert translation
// Body: { entityType, slug, locale, fields }
export async function POST(request: NextRequest) {
  const secret = request.headers.get('x-admin-secret')
  if (secret !== process.env.ADMIN_SECRET) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  }

  try {
    await connectDB()
    const { entityType, slug, locale, fields } = await request.json()

    if (!entityType || !slug || !locale) {
      return NextResponse.json({ error: 'entityType, slug e locale são obrigatórios' }, { status: 400 })
    }

    const result = await Translation.findOneAndUpdate(
      { entityType, slug, locale },
      { $set: { fields } },
      { upsert: true, new: true }
    )

    return NextResponse.json({ translation: result })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

// DELETE /api/translations?entityType=&slug=&locale=
export async function DELETE(request: NextRequest) {
  const secret = request.headers.get('x-admin-secret')
  if (secret !== process.env.ADMIN_SECRET) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const entityType = searchParams.get('entityType')
  const slug = searchParams.get('slug')
  const locale = searchParams.get('locale')

  try {
    await connectDB()
    await Translation.findOneAndDelete({ entityType, slug, locale })
    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
