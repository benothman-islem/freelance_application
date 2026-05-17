'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Plus, Briefcase, Euro, Users, Star, TrendingUp } from 'lucide-react';

interface Freelancer {
  id: string;
  name: string;
  avatar: string | null;
}

interface Contract {
  id: string;
  status: 'ACTIVE' | 'COMPLETED' | 'PENDING' | string;
  startDate?: string | null;
  endDate?: string | null;
  freelancer?: Freelancer | null;
}

interface Project {
  id: string;
  title: string;
  status: 'IN_PROGRESS' | 'COMPLETED' | 'OPEN' | string;
  budget: number;
  contracts?: Contract[];
}

interface TeamMember {
  id: string;
  name: string;
  title: string;
  avatar: string | null;
  skills: string[];
  activeContracts: number;
  pendingContracts: number;
  completedContracts: number;
  projectCount: number;
  averageRating: number | null;
}

interface EnterpriseDashboardProps {
  data: {
    projects: Project[];
    contracts: Contract[];
    totalSpent: number;
    teamMembers: TeamMember[];
    averageRating: number | null;
  };
}

const tabs = [
  { key: 'active', label: 'Active' },
  { key: 'all', label: 'All' },
  { key: 'completed', label: 'Completed' },
];

function formatDate(date?: string | null) {
  if (!date) return 'Unknown date';
  return new Date(date).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

function formatCurrency(value: number) {
  return value.toLocaleString('en-US', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  });
}

function getProgress(project: Project) {
  if (project.status === 'COMPLETED') return 100;

  const activeContract = project.contracts?.find((contract) => contract.status === 'ACTIVE');
  const referenceContract = activeContract || project.contracts?.[0];

  if (referenceContract?.startDate && referenceContract?.endDate) {
    const start = new Date(referenceContract.startDate).getTime();
    const end = new Date(referenceContract.endDate).getTime();
    const now = Date.now();

    if (end <= start) return 40;

    const ratio = ((now - start) / (end - start)) * 100;
    return Math.min(100, Math.max(15, Math.round(ratio)));
  }

  if (project.status === 'IN_PROGRESS') return 45;
  return project.status === 'OPEN' ? 20 : 0;
}

function initials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0]?.toUpperCase())
    .filter(Boolean)
    .slice(0, 2)
    .join('');
}

export function EnterpriseDashboard({ data }: EnterpriseDashboardProps) {
  const { projects, totalSpent, teamMembers, averageRating } = data;
  const [activeTab, setActiveTab] = useState('active');

  const filteredProjects = useMemo(() => {
    if (activeTab === 'active') {
      return projects.filter((project) => project.status === 'IN_PROGRESS');
    }

    if (activeTab === 'completed') {
      return projects.filter((project) => project.status === 'COMPLETED');
    }

    return projects;
  }, [activeTab, projects]);

  const projectCounts = useMemo(
    () => ({
      active: projects.filter((project) => project.status === 'IN_PROGRESS').length,
      completed: projects.filter((project) => project.status === 'COMPLETED').length,
      total: projects.length,
    }),
    [projects]
  );

  const freelancersCount = teamMembers.length;
  const stats = [
    {
      label: 'Total budget spent',
      value: formatCurrency(totalSpent),
      icon: Euro,
    },
    {
      label: 'Active projects',
      value: projectCounts.active,
      icon: Briefcase,
    },
    {
      label: 'Freelancers in team',
      value: freelancersCount,
      icon: Users,
    },
    {
      label: 'Average team rating',
      value: averageRating ? `${averageRating.toFixed(1)}/5` : 'N/A',
      icon: TrendingUp,
    },
  ];

  return (
    <section className="text-slate-950">
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Enterprise Dashboard</h1>
          <p className="mt-1 text-sm text-slate-600">Manage your teams and projects in one place</p>
        </div>

        <Link
          href="/projects/new"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-slate-950 px-4 text-sm font-bold text-white transition hover:bg-slate-800"
        >
          <Plus className="h-4 w-4" />
          New Project
        </Link>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div key={stat.label} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <Icon className="h-4 w-4" />
                <span>{stat.label}</span>
              </div>
              <p className="mt-3 text-2xl font-bold text-slate-950">{stat.value}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-7 grid gap-7 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div>
            <h2 className="text-base font-bold text-slate-950">Projects in progress</h2>
            <p className="mt-2 text-sm text-slate-600">Track the progress of all your projects</p>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {tabs.map((tab) => {
              const count = tab.key === 'active' ? projectCounts.active : tab.key === 'completed' ? projectCounts.completed : projectCounts.total;

              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`rounded-full px-3 py-2 text-xs font-bold shadow-sm transition ${
                    activeTab === tab.key
                      ? 'bg-white text-slate-950 ring-1 ring-slate-200'
                      : 'bg-slate-100 text-slate-700 hover:bg-white hover:ring-1 hover:ring-slate-200'
                  }`}
                >
                  {tab.label} ({count})
                </button>
              );
            })}
          </div>

          <div className="mt-5 space-y-4">
            {filteredProjects.length > 0 ? (
              filteredProjects.map((project) => {
                const progress = getProgress(project);
                const activeContract = project.contracts?.find((contract) => contract.status === 'ACTIVE');
                const dueDate = activeContract?.endDate || project.contracts?.[0]?.endDate;
                const assignee = activeContract?.freelancer?.name || project.contracts?.[0]?.freelancer?.name;
                const statusLabel = project.status === 'COMPLETED' ? 'Completed' : project.status === 'IN_PROGRESS' ? 'In progress' : 'Open';

                return (
                  <article key={project.id} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <h3 className="text-base font-bold text-slate-950">{project.title}</h3>
                        <p className="mt-2 text-sm text-slate-600">
                          Assigned to {assignee || 'Unassigned freelancer'}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-md bg-blue-100 px-2 py-1 text-xs font-bold text-blue-700">
                        {statusLabel}
                      </span>
                    </div>

                    <div className="mt-4">
                      <div className="mb-2 flex items-center justify-between text-sm text-slate-600">
                        <span>Progress</span>
                        <span className="font-medium text-slate-950">{progress}%</span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-slate-200">
                        <div className="h-full rounded-full bg-blue-600" style={{ width: `${progress}%` }} />
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3 text-sm">
                      <span className="text-slate-600">Due date: {formatDate(dueDate)}</span>
                      <span className="font-medium text-blue-600">{formatCurrency(project.budget)}</span>
                    </div>

                    <Link
                      href={`/projects/${project.id}`}
                      className="mt-3 inline-flex h-9 items-center justify-center rounded-md border border-slate-200 bg-white px-3 text-sm font-bold text-slate-950 transition hover:bg-slate-50"
                    >
                      View details
                    </Link>
                  </article>
                );
              })
            ) : (
              <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center">
                <Briefcase className="mx-auto h-10 w-10 text-slate-400" />
                <p className="mt-4 text-sm font-bold text-slate-950">No projects found</p>
                <p className="mt-2 text-sm text-slate-500">Create a project to start tracking your team&apos;s work.</p>
              </div>
            )}
          </div>
        </section>

        <aside className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-950">My freelancer team</h2>
          <p className="mt-2 text-sm text-slate-600">Manage your trusted collaborators</p>

          <div className="mt-6 space-y-4">
            {teamMembers.length > 0 ? (
              teamMembers.map((member) => (
                <article key={member.id} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-100 text-sm font-medium text-slate-950">
                      {member.avatar ? (
                        <Image
                          src={member.avatar}
                          alt={member.name}
                          width={36}
                          height={36}
                          className="h-9 w-9 rounded-full object-cover"
                        />
                      ) : (
                        initials(member.name)
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-slate-950">{member.name}</p>
                          <p className="mt-1 truncate text-xs text-slate-600">{member.title}</p>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-amber-600">
                          {member.averageRating ? member.averageRating.toFixed(1) : 'N/A'}
                          <Star className="h-3 w-3 fill-current" />
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2">
                        {member.skills.slice(0, 3).map((skill) => (
                          <span key={skill} className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-950">
                            {skill}
                          </span>
                        ))}
                      </div>

                      <p className="mt-3 text-xs text-slate-600">
                        {member.projectCount} active project{member.projectCount !== 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>
                </article>
              ))
            ) : (
              <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center">
                <p className="text-sm font-bold text-slate-950">No freelancers on your team</p>
                <p className="mt-2 text-sm text-slate-500">Add freelancers through contracts to get started.</p>
              </div>
            )}

            <Link
              href="/freelancers"
              className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm font-bold text-slate-950 transition hover:bg-slate-50"
            >
              <Plus className="h-4 w-4" />
              Add freelancer
            </Link>
          </div>
        </aside>
      </div>
    </section>
  );
}
