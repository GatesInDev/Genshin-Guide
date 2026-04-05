import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import Domain from '@/lib/models/Domain'

export async function GET() {
  await connectDB()
  const domains = await Domain.find({}).sort({ name: 1 })
  return NextResponse.json(domains)
}

export async function POST(req: Request) {
  try {
    await connectDB()
    const body = await req.json()
    const domain = await Domain.create(body)
    return NextResponse.json(domain, { status: 201 })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 })
  }
}
