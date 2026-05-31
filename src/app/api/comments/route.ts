import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function POST(request: Request) {
  const body = await request.json()
  const comment = await prisma.comment.create({
    data: {
      content: body.content,
      authorId: body.authorId,
      taskId: body.taskId
    }
  })
  return NextResponse.json(comment)
}

export async function DELETE(request: Request) {
  const body = await request.json()
  await prisma.comment.delete({ where: { id: body.id } })
  return NextResponse.json({ success: true })
}
