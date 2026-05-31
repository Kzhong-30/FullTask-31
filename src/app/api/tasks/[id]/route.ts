import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const { id } = params
  const body = await request.json()
  
  const data: any = {}
  if (body.status) data.status = body.status
  if (body.title) data.title = body.title
  if (body.description !== undefined) data.description = body.description
  if (body.priority) data.priority = body.priority
  if (body.dueDate !== undefined) data.dueDate = body.dueDate ? new Date(body.dueDate) : null
  if (body.assigneeId !== undefined) data.assigneeId = body.assigneeId
  
  const task = await prisma.task.update({
    where: { id },
    data,
    include: {
      subTasks: true,
      comments: {
        orderBy: { createdAt: 'desc' }
      }
    }
  })
  return NextResponse.json(task)
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  const { id } = params
  await prisma.task.delete({ where: { id } })
  return NextResponse.json({ success: true })
}
