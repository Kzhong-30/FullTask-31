import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function POST(request: Request) {
  const body = await request.json()
  const subTask = await prisma.subTask.create({
    data: {
      title: body.title,
      taskId: body.taskId
    }
  })
  return NextResponse.json(subTask)
}

export async function PATCH(request: Request) {
  const body = await request.json()
  const subTask = await prisma.subTask.update({
    where: { id: body.id },
    data: {
      completed: body.completed,
      title: body.title
    }
  })
  return NextResponse.json(subTask)
}

export async function DELETE(request: Request) {
  const body = await request.json()
  await prisma.subTask.delete({ where: { id: body.id } })
  return NextResponse.json({ success: true })
}
