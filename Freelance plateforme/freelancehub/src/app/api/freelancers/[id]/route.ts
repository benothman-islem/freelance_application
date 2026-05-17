import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

function parseStringList(value?: string | null) {
  if (!value) return [];

  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) {
      return parsed.map((item) => String(item).trim()).filter(Boolean);
    }
  } catch {
    // Stored profile lists can also be comma-separated strings.
  }

  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function parsePortfolio(value?: string | null) {
  if (!value) return [];

  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) {
      return parsed
        .map((item) => {
          if (typeof item === 'string') {
            return { title: item, description: '', url: '' };
          }

          if (item && typeof item === 'object') {
            const entry = item as Record<string, unknown>;
            return {
              title: String(entry.title ?? entry.name ?? 'Portfolio item'),
              description: String(entry.description ?? ''),
              url: String(entry.url ?? entry.link ?? ''),
            };
          }

          return null;
        })
        .filter(Boolean);
    }
  } catch {
    // Fall back to line-separated text.
  }

  return value
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => ({ title: item, description: '', url: '' }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const freelancer = await prisma.user.findFirst({
      where: {
        id,
        role: 'FREELANCER',
      },
      select: {
        id: true,
        name: true,
        email: true,
        avatar: true,
        bio: true,
        location: true,
        website: true,
        phone: true,
        title: true,
        skills: true,
        experience: true,
        hourlyRate: true,
        portfolio: true,
        createdAt: true,
        freelancerContracts: {
          select: {
            id: true,
            terms: true,
            startDate: true,
            endDate: true,
            rate: true,
            status: true,
            project: {
              select: {
                id: true,
                title: true,
                category: true,
                description: true,
              },
            },
            client: {
              select: {
                id: true,
                name: true,
                company: true,
              },
            },
          },
          orderBy: { startDate: 'desc' },
        },
        proposals: {
          select: {
            id: true,
            createdAt: true,
            proposedRate: true,
            project: {
              select: {
                id: true,
                title: true,
                category: true,
                status: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
        receivedReviews: {
          select: {
            id: true,
            rating: true,
            comment: true,
            createdAt: true,
            reviewer: {
              select: {
                name: true,
                company: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: 6,
        },
      },
    });

    if (!freelancer) {
      return NextResponse.json({ message: 'Freelancer not found' }, { status: 404 });
    }

    const reviews = freelancer.receivedReviews;
    const averageRating = reviews.length
      ? Number((reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1))
      : 0;
    const completedProjects = freelancer.freelancerContracts.filter(
      (contract) => contract.status === 'COMPLETED'
    ).length;
    const activeContracts = freelancer.freelancerContracts.filter(
      (contract) => contract.status === 'ACTIVE'
    ).length;

    return NextResponse.json({
      ...freelancer,
      skills: parseStringList(freelancer.skills),
      portfolio: parsePortfolio(freelancer.portfolio),
      stats: {
        averageRating,
        reviewCount: reviews.length,
        completedProjects,
        activeContracts,
        totalProjects: freelancer.freelancerContracts.length,
        proposalCount: freelancer.proposals.length,
      },
    });
  } catch (error) {
    console.error('Failed to fetch freelancer profile:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}
