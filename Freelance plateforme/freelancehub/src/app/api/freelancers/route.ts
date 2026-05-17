import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

function parseSkills(value?: string | null) {
  if (!value) return [];

  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) {
      return parsed.map((skill) => String(skill).trim()).filter(Boolean);
    }
  } catch {
    // Fall back to comma-separated parsing
  }

  return value
    .split(',')
    .map((skill) => skill.trim())
    .filter(Boolean);
}

export async function GET() {
  try {
    const users = await prisma.user.findMany({
      where: {
        role: 'FREELANCER',
      },
      select: {
        id: true,
        name: true,
        title: true,
        bio: true,
        location: true,
        skills: true,
        hourlyRate: true,
        experience: true,
        avatar: true,
        freelancerContracts: {
          select: {
            status: true,
          },
        },
        receivedReviews: {
          select: {
            rating: true,
          },
        },
      },
    });

    const freelancers = users
      .map((user) => {
        const skills = parseSkills(user.skills);
        const reviews = user.receivedReviews;
        const contractStatuses = user.freelancerContracts.map((contract) => contract.status);
        const rating = reviews.length
          ? parseFloat(
              (
                reviews.reduce((sum, review) => sum + review.rating, 0) /
                reviews.length
              ).toFixed(1)
            )
          : 0;

        return {
          id: user.id,
          name: user.name ?? 'Freelancer',
          title: user.title ?? 'Freelancer',
          description: user.bio ?? 'Experienced freelancer ready to deliver quality work.',
          rating,
          reviews: reviews.length,
          projects: user.freelancerContracts.length,
          hourlyRate: user.hourlyRate ?? 0,
          location: user.location ?? 'Remote',
          skills,
          image: user.avatar ?? null,
          isTopRated: rating >= 4.5,
          available: !contractStatuses.includes('ACTIVE'),
          category: skills.length > 0 ? skills[0] : user.title?.split(' ')[0] ?? 'General',
        };
      });

    return NextResponse.json(freelancers);
  } catch (error) {
    console.error('Failed to fetch freelancers:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}
