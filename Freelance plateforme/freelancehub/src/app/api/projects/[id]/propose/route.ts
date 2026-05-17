import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id || session.user.role !== 'FREELANCER') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const { coverLetter, proposedRate } = await request.json();

    if (!coverLetter || !proposedRate) {
      return NextResponse.json(
        { message: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check if project exists
    const project = await prisma.project.findUnique({
      where: { id },
    });

    if (!project) {
      return NextResponse.json(
        { message: 'Project not found' },
        { status: 404 }
      );
    }

    // Check if proposal already exists
    const existingProposal = await prisma.proposal.findUnique({
      where: {
        freelancerId_projectId: {
          freelancerId: session.user.id,
          projectId: id,
        },
      },
    });

    if (existingProposal) {
      return NextResponse.json(
        { message: 'You have already submitted a proposal for this project' },
        { status: 400 }
      );
    }

    const proposal = await prisma.proposal.create({
      data: {
        coverLetter,
        proposedRate,
        freelancerId: session.user.id,
        projectId: id,
      },
    });

    return NextResponse.json(proposal, { status: 201 });
  } catch (error) {
    console.error('Failed to create proposal:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}
