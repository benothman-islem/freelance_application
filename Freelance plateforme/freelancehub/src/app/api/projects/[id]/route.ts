import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    const { id } = await params;
    const project = await prisma.project.findUnique({
      where: { id },
      include: {
        client: {
          select: { id: true, name: true, email: true, avatar: true, company: true, role: true },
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
                avatar: true,
                title: true,
                role: true,
                freelancerContracts: {
                  select: { id: true },
                },
                receivedReviews: {
                  select: { rating: true },
                },
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        _count: {
          select: { proposals: true },
        },
      },
    });

    if (!project) {
      return NextResponse.json(
        { message: 'Project not found' },
        { status: 404 }
      );
    }

    const isOwner = session?.user?.id === project.clientId;

    return NextResponse.json({
      ...project,
      proposals: isOwner ? project.proposals : [],
    });
  } catch (error) {
    console.error('Failed to fetch project:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}
