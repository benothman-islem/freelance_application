import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { ClientDashboard } from '@/components/dashboard/ClientDashboard';
import { FreelancerDashboard } from '@/components/dashboard/FreelancerDashboard';
import { EnterpriseDashboard } from '@/components/dashboard/EnterpriseDashboard';
import type { ComponentProps } from 'react';

type FreelancerDashboardData = ComponentProps<typeof FreelancerDashboard>['data'];
type ClientDashboardData = ComponentProps<typeof ClientDashboard>['data'];
type EnterpriseDashboardData = ComponentProps<typeof EnterpriseDashboard>['data'];
type EnterpriseTeamMemberDraft = Omit<EnterpriseDashboardData['teamMembers'][number], 'projectCount'> & {
  projectTitles: Set<string>;
};

function parseSkills(value?: string | null) {
  if (!value) return [];

  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) {
      return parsed.map((skill) => String(skill).trim()).filter(Boolean);
    }
  } catch {
    // ignore
  }

  return String(value)
    .split(',')
    .map((skill) => skill.trim())
    .filter(Boolean);
}

function getMonthLabel(date: Date) {
  return new Intl.DateTimeFormat('fr-FR', { month: 'short' }).format(date);
}

async function getDashboardData(userId: string, role: string): Promise<unknown> {
  switch (role) {
    case 'CLIENT':
      const clientProjects = await prisma.project.findMany({
        where: { clientId: userId },
        include: {
          contracts: {
            include: {
              freelancer: true,
              payments: true,
            },
          },
          _count: {
            select: { proposals: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      const activeContracts = await prisma.contract.count({
        where: {
          clientId: userId,
          status: { in: ['PENDING', 'ACTIVE'] },
        },
      });

      return { projects: clientProjects, activeContracts };

    case 'FREELANCER': {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          name: true,
          title: true,
          bio: true,
          avatar: true,
          location: true,
          hourlyRate: true,
          skills: true,
        },
      });

      const freelancerProposals = await prisma.proposal.findMany({
        where: { freelancerId: userId },
        include: {
          project: {
            include: {
              client: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      const activeFreelancerContracts = await prisma.contract.count({
        where: {
          freelancerId: userId,
          status: 'ACTIVE',
        },
      });

      const completedFreelancerContracts = await prisma.contract.count({
        where: {
          freelancerId: userId,
          status: 'COMPLETED',
        },
      });

      const totalEarnings = await prisma.payment.aggregate({
        where: {
          payeeId: userId,
          status: 'RELEASED',
        },
        _sum: {
          amount: true,
        },
      });

      const earnings = await prisma.payment.findMany({
        where: {
          payeeId: userId,
          status: 'RELEASED',
        },
        select: {
          amount: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'asc' },
      });

      const reviews = await prisma.review.findMany({
        where: { revieweeId: userId },
        select: {
          rating: true,
        },
      });

      const openProjects = await prisma.project.findMany({
        where: {
          status: 'OPEN',
          client: {
            role: {
              in: ['CLIENT', 'ENTERPRISE'],
            },
          },
          id: {
            notIn: freelancerProposals.map((proposal) => proposal.projectId),
          },
        },
        include: {
          client: {
            select: {
              name: true,
              company: true,
            },
          },
          _count: {
            select: { proposals: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 6,
      });

      const skills = parseSkills(user?.skills);
      let recommendedProjects = openProjects.filter((project) => {
        if (!skills.length) return true;
        const projectSkills = String(project.skills || '')
          .split(',')
          .map((skill) => skill.trim().toLowerCase());
        return skills.some((skill) => projectSkills.includes(skill.toLowerCase()));
      });

      if (!recommendedProjects.length) {
        recommendedProjects = openProjects;
      }

      const now = new Date();
      const earningsByMonth = Array.from({ length: 6 }, (_, index) => {
        const monthDate = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
        const monthLabel = getMonthLabel(monthDate);
        const amount = earnings
          .filter((payment) => payment.createdAt.getMonth() === monthDate.getMonth() && payment.createdAt.getFullYear() === monthDate.getFullYear())
          .reduce((sum, payment) => sum + payment.amount, 0);
        return { month: monthLabel, amount };
      });

      const proposalsByMonth = Array.from({ length: 6 }, (_, index) => {
        const monthDate = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
        const monthLabel = getMonthLabel(monthDate);
        const count = freelancerProposals.filter(
          (proposal) =>
            proposal.createdAt.getMonth() === monthDate.getMonth() &&
            proposal.createdAt.getFullYear() === monthDate.getFullYear()
        ).length;
        return { month: monthLabel, count };
      });

      const averageRating = reviews.length
        ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
        : null;

      const profileFields = [
        Boolean(user?.name),
        Boolean(user?.title),
        Boolean(user?.bio),
        Boolean(skills.length),
        Boolean(user?.location),
        Boolean(user?.hourlyRate),
      ];

      const profileCompletionPercent = Math.round(
        (profileFields.filter(Boolean).length / profileFields.length) * 100
      );

      return {
        proposals: freelancerProposals.slice(0, 5).map((proposal) => ({
          ...proposal,
          createdAt: proposal.createdAt.toISOString(),
        })),
        activeContracts: activeFreelancerContracts,
        totalEarnings: totalEarnings._sum.amount || 0,
        completedProjects: completedFreelancerContracts,
        skills,
        profile: {
          percent: profileCompletionPercent,
          checklist: [
            { label: 'Professional title', done: Boolean(user?.title) },
            { label: 'Complete bio', done: Boolean(user?.bio) },
            { label: 'Skills added', done: Boolean(skills.length) },
            { label: 'Location', done: Boolean(user?.location) },
            { label: 'Hourly rate', done: Boolean(user?.hourlyRate) },
          ],
        },
        earningsByMonth,
        proposalsByMonth,
        averageRating: averageRating ? Number(averageRating.toFixed(1)) : null,
        recommendedProjects: recommendedProjects.slice(0, 5).map((project) => ({
          ...project,
          createdAt: project.createdAt.toISOString(),
        })),
      };
    }

    case 'ENTERPRISE':
      const enterpriseProjects = await prisma.project.findMany({
        where: { clientId: userId },
        include: {
          contracts: {
            include: {
              freelancer: {
                select: {
                  id: true,
                  name: true,
                  title: true,
                  avatar: true,
                  skills: true,
                },
              },
              payments: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
      });

      const enterpriseContracts = await prisma.contract.findMany({
        where: { clientId: userId },
        include: {
          freelancer: {
            select: {
              id: true,
              name: true,
              title: true,
              avatar: true,
              skills: true,
            },
          },
          project: {
            select: {
              id: true,
              title: true,
            },
          },
          payments: true,
        },
      });

      const totalSpent = await prisma.payment.aggregate({
        where: {
          payerId: userId,
          status: 'RELEASED',
        },
        _sum: {
          amount: true,
        },
      });

      const freelancerIds = Array.from(new Set(enterpriseContracts.map((contract) => contract.freelancerId)));

      const reviewAverages = await prisma.review.groupBy({
        by: ['revieweeId'],
        where: {
          revieweeId: {
            in: freelancerIds,
          },
        },
        _avg: {
          rating: true,
        },
      });

      const reviewRatingMap = new Map(
        reviewAverages.map((rating) => [rating.revieweeId, rating._avg.rating])
      );

      const teamMembersMap = new Map<string, EnterpriseTeamMemberDraft>();

      enterpriseContracts.forEach((contract) => {
        const freelancer = contract.freelancer;

        if (!teamMembersMap.has(freelancer.id)) {
          teamMembersMap.set(freelancer.id, {
            id: freelancer.id,
            name: freelancer.name || 'Freelancer',
            title: freelancer.title || 'Spécialiste',
            avatar: freelancer.avatar || null,
            skills: parseSkills(freelancer.skills),
            activeContracts: 0,
            pendingContracts: 0,
            completedContracts: 0,
            projectTitles: new Set<string>(),
            averageRating: reviewRatingMap.get(freelancer.id) ?? null,
          });
        }

        const member = teamMembersMap.get(freelancer.id)!;

        if (contract.status === 'ACTIVE') {
          member.activeContracts += 1;
        }

        if (contract.status === 'PENDING') {
          member.pendingContracts += 1;
        }

        if (contract.status === 'COMPLETED') {
          member.completedContracts += 1;
        }

        member.projectTitles.add(contract.project.title);
      });

      const teamMembers = Array.from(teamMembersMap.values()).map((member) => ({
        ...member,
        projectCount: member.projectTitles.size,
      }));

      const ratedMembers = teamMembers.filter((member) => member.averageRating !== null);
      const averageRating = ratedMembers.length
        ? ratedMembers.reduce((sum, member) => sum + (member.averageRating ?? 0), 0) / ratedMembers.length
        : null;

      return {
        projects: enterpriseProjects,
        contracts: enterpriseContracts,
        totalSpent: totalSpent._sum.amount || 0,
        teamMembers,
        averageRating,
      };

    default:
      return {};
  }
}

export default async function Dashboard() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect('/auth/signin');
  }

  const dashboardData = await getDashboardData(session.user.id, session.user.role);

  return (
    <div className="min-h-screen bg-gray-50">
      

      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {session.user.role !== 'CLIENT' && session.user.role !== 'FREELANCER' && session.user.role !== 'ENTERPRISE' && (
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">
              Welcome back, {session.user.name}!
            </h1>
            <p className="mt-2 text-gray-600">
              Here&apos;s what&apos;s happening with your {session.user.role.toLowerCase()} account.
            </p>
          </div>
        )}

        {session.user.role === 'CLIENT' && (
          <ClientDashboard data={dashboardData as ClientDashboardData} />
        )}

        {session.user.role === 'FREELANCER' && (
          <FreelancerDashboard data={dashboardData as FreelancerDashboardData} />
        )}

        {session.user.role === 'ENTERPRISE' && (
          <EnterpriseDashboard data={dashboardData as EnterpriseDashboardData} />
        )}
      </main>
    </div>
  );
}
