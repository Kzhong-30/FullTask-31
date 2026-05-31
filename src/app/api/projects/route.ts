import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
  const projects = await prisma.project.findMany({
    include: {
      _count: {
        select: { tasks: true, members: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  })
  return NextResponse.json(projects)
}

export async function POST(request: Request) {
  const body = await request.json()
  const project = await prisma.project.create({
    data: {
      name: body.name,
      description: body.description
    }
  })
  return NextResponse.json(project)
}
