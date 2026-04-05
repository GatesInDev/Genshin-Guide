import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import Domain from '@/lib/models/Domain'

interface Props {
  params: Promise<{ slug: string }>
}

export async function PUT(req: Request, props: Props) {
  try {
    const { slug } = await props.params
    await connectDB()
    const body = await req.json()
    const updated = await Domain.findOneAndUpdate({ slug }, body, { new: true })
    if (!updated) return NextResponse.json({ error: 'Domínio não encontrado' }, { status: 404 })
    return NextResponse.json(updated)
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 })
  }
}

export async function DELETE(req: Request, props: Props) {
  try {
    const { slug } = await props.params
    await connectDB()
    const deleted = await Domain.findOneAndDelete({ slug })
    if (!deleted) return NextResponse.json({ error: 'Domínio não encontrado' }, { status: 404 })
    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 })
  }
}
