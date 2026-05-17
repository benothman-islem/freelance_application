import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    const projects = await prisma.project.findMany({
      where: {
        client: {
          role: {
            in: ['CLIENT', 'ENTERPRISE'],
          },
        },
        OR: [
          { status: 'OPEN' },
          ...(session?.user?.id ? [{ clientId: session.user.id }] : []),
        ],
      },
      include: {
        client: {
          select: { id: true, name: true, company: true, role: true },
        },
        proposals: {
          select: {
            id: true,
            coverLetter: true,
            proposedRate: true,
            estimatedHours: true,
            proposedDeadline: true,
            createdAt: true,
            freelancer: {
              select: {
                id: true,
                name: true,
                email: true,
                title: true,
                hourlyRate: true,
                location: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        _count: {
          select: { proposals: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(
      projects.map((project) => ({
        ...project,
        proposals: session?.user?.id === project.clientId ? project.proposals : [],
      }))
    );
  } catch (error) {
    console.error('Failed to fetch projects:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (
      !session?.user?.id ||
      (session.user.role !== 'CLIENT' && session.user.role !== 'ENTERPRISE')
    ) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const {
      title,
      description,
      budget,
      budgetType,
      duration,
      skills,
      category,
    } = await request.json();

    if (!title || !description || !budget || !category) {
      return NextResponse.json(
        { message: 'Missing required fields' },
        { status: 400 }
      );
    }

    const project = await prisma.project.create({
      data: {
        title,
        description,
        budget,
        budgetType,
        duration,
        skills,
        category,
        clientId: session.user.id,
        status: 'OPEN',
      },
    });

    return NextResponse.json(project, { status: 201 });
  } catch (error) {
    console.error('Failed to create project:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}
