import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/prisma';
import { authOptions } from '@/lib/auth';

async function getProjectForResponse(projectId: string, ownerId: string) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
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
              avatar: true,
              email: true,
              title: true,
              role: true,
              hourlyRate: true,
              location: true,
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

  if (!project) return null;

  return {
    ...project,
    proposals: project.clientId === ownerId ? project.proposals : [],
  };
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; proposalId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    const { id, proposalId } = await params;

    if (!session?.user?.id) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { action } = await request.json();

    if (action !== 'accept' && action !== 'reject') {
      return NextResponse.json({ message: 'Invalid proposal action' }, { status: 400 });
    }

    const proposal = await prisma.proposal.findUnique({
      where: { id: proposalId },
      include: {
        project: {
          select: {
            id: true,
            clientId: true,
            status: true,
          },
        },
      },
    });

    if (!proposal || proposal.projectId !== id) {
      return NextResponse.json({ message: 'Proposal not found' }, { status: 404 });
    }

    if (proposal.project.clientId !== session.user.id) {
      return NextResponse.json({ message: 'Only the project owner can manage proposals' }, { status: 403 });
    }

    if (action === 'accept' && proposal.project.status !== 'OPEN') {
      return NextResponse.json({ message: 'Only open projects can accept proposals' }, { status: 400 });
    }

    if (action === 'reject') {
      await prisma.proposal.delete({
        where: { id: proposalId },
      });
    } else {
      await prisma.$transaction(async (transaction) => {
        const existingContract = await transaction.contract.findFirst({
          where: {
            projectId: id,
            freelancerId: proposal.freelancerId,
            status: { in: ['PENDING', 'ACTIVE'] },
          },
        });

        if (!existingContract) {
          await transaction.contract.create({
            data: {
              terms: proposal.coverLetter,
              startDate: new Date(),
              rate: proposal.proposedRate,
              status: 'ACTIVE',
              clientId: session.user.id,
              freelancerId: proposal.freelancerId,
              projectId: id,
            },
          });
        }

        await transaction.project.update({
          where: { id },
          data: { status: 'IN_PROGRESS' },
        });
      });
    }

    const updatedProject = await getProjectForResponse(id, session.user.id);

    return NextResponse.json({
      message: action === 'accept' ? 'Proposal accepted.' : 'Proposal rejected.',
      project: updatedProject,
    });
  } catch (error) {
    console.error('Failed to manage proposal:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}
