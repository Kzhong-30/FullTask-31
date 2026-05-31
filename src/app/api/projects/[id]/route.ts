import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const { id } = params;
  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      tasks: {
        include: {
          subTasks: true,
          comments: {
            orderBy: { createdAt: 'desc' },
          },
        },
      },
      members: true,
    },
  });

  if (!project) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 });
  }

  return NextResponse.json(project);
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const { id } = params;
  const body = await request.json();
  const project = await prisma.project.update({
    where: { id },
    data: {
      name: body.name,
      description: body.description,
    },
  });
  return NextResponse.json(project);
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await prisma.project.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
