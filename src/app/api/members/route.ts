import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function POST(request: Request) {
  const body = await request.json()
  const member = await prisma.projectMember.create({
    data: {
      email: body.email,
      name: body.name,
      projectId: body.projectId
    }
  })
  return NextResponse.json(member)
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  await prisma.projectMember.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}