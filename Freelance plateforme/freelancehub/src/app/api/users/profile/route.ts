import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

function parseSkills(value?: string | null) {
  if (!value) return [];

  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) {
      return parsed.map((skill) => String(skill).trim()).filter(Boolean);
    }
  } catch {
    // fall through
  }

  return String(value)
    .split(',')
    .map((skill) => skill.trim())
    .filter(Boolean);
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
        bio: true,
        location: true,
        website: true,
        phone: true,
        company: true,
        title: true,
        skills: true,
        hourlyRate: true,
        proposals: {
          select: {
            id: true,
            proposedRate: true,
            createdAt: true,
            project: {
              select: {
                id: true,
                title: true,
                status: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
        _count: {
          select: {
            proposals: true,
            freelancerContracts: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({
      ...user,
      skills: parseSkills(user.skills),
    });
  } catch (error) {
    console.error('Failed to fetch user profile:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { name, email, avatar, bio, location, website, phone, title, hourlyRate, skills } = await request.json();

    const user = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        name: name === undefined ? undefined : name || null,
        email: email === undefined ? undefined : email || null,
        avatar: avatar === undefined ? undefined : avatar || null,
        bio: bio === undefined ? undefined : bio || null,
        location: location === undefined ? undefined : location || null,
        website: website === undefined ? undefined : website || null,
        phone: phone === undefined ? undefined : phone || null,
        title: title === undefined ? undefined : title || null,
        hourlyRate: hourlyRate === undefined || hourlyRate === '' || hourlyRate === null ? null : Number(hourlyRate),
        skills: Array.isArray(skills) ? JSON.stringify(skills.filter(Boolean)) : undefined,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
        bio: true,
        location: true,
        website: true,
        phone: true,
        company: true,
        title: true,
        skills: true,
        hourlyRate: true,
        proposals: {
          select: {
            id: true,
            proposedRate: true,
            createdAt: true,
            project: {
              select: {
                id: true,
                title: true,
                status: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
        _count: {
          select: {
            proposals: true,
            freelancerContracts: true,
          },
        },
      },
    });

    return NextResponse.json({
      ...user,
      skills: parseSkills(user.skills),
    });
  } catch (error) {
    console.error('Failed to update user profile:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}
