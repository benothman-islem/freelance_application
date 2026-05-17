'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Briefcase,
  CheckCircle,
  Clock,
  Euro,
  MessageCircle,
  Star,
  TrendingUp,
} from 'lucide-react';

interface ProposalItem {
  id: string;
  proposedRate: number;
  createdAt: string;
  project: {
    id: string;
    title: string;
    client: { id: string; name: string };
  };
}

interface RecommendedProject {
  id: string;
  title: string;
  description: string;
  budget: number;
  budgetType: string;
  category: string;
  createdAt: string;
  client: { name?: string | null; company?: string | null };
  _count: { proposals: number };
}

interface FreelancerDashboardProps {
  data: {
    proposals: ProposalItem[];
    activeContracts: number;
    totalEarnings: number;
    completedProjects: number;
    skills: string[];
    profile: {
      percent: number;
      checklist: { label: string; done: boolean }[];
    };
    averageRating: number | null;
    recommendedProjects: RecommendedProject[];
  };
}

const checklistLabels: Record<string, string> = {
  'Professional title': 'Professional title',
  'Complete bio': 'Complete bio',
  'Skills added': 'Skills added',
  Location: 'Location',
  'Hourly rate': 'Hourly rate',
};

const formatCurrency = (value: number) =>
  value.toLocaleString('en-US', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  });

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString('en-US', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

export function FreelancerDashboard({ data }: FreelancerDashboardProps) {
  const {
    proposals,
    activeContracts,
    totalEarnings,
    completedProjects,
    skills,
    profile,
    averageRating,
    recommendedProjects,
  } = data;

  const [activeTab, setActiveTab] = useState<'applications' | 'recommendations'>('applications');

  const stats = [
    {
      label: 'Total earnings',
      value: formatCurrency(totalEarnings),
      icon: Euro,
    },
    {
      label: 'Active projects',
      value: activeContracts,
      icon: Briefcase,
    },
    {
      label: 'Completed projects',
      value: completedProjects,
      icon: CheckCircle,
    },
    {
      label: 'Average rating',
      value: averageRating ? `${averageRating.toFixed(1)}/5` : 'N/A',
      icon: Star,
    },
  ];

  return (
    <section className="text-slate-950">
      <div className="mb-7">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Freelancer Dashboard</h1>
        <p className="mt-1 text-sm text-slate-600">Manage your projects and grow your business</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div key={stat.label} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <Icon className="h-4 w-4" />
                    <span>{stat.label}</span>
                  </div>
                  <p className="mt-3 text-xl font-bold text-slate-950">{stat.value}</p>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('applications')}
              className={`rounded-full px-3 py-2 text-xs font-semibold shadow-sm transition ${
                activeTab === 'applications'
                  ? 'bg-white text-slate-950 ring-1 ring-slate-200'
                  : 'bg-slate-100 text-slate-700 hover:bg-white hover:ring-1 hover:ring-slate-200'
              }`}
            >
              My applications ({proposals.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('recommendations')}
              className={`rounded-full px-3 py-2 text-xs font-semibold shadow-sm transition ${
                activeTab === 'recommendations'
                  ? 'bg-white text-slate-950 ring-1 ring-slate-200'
                  : 'bg-slate-100 text-slate-700 hover:bg-white hover:ring-1 hover:ring-slate-200'
              }`}
            >
              Recommended projects ({recommendedProjects.length})
            </button>
          </div>

          {activeTab === 'applications' ? (
            <div className="space-y-4">
              {proposals.length > 0 ? (
                proposals.map((proposal, index) => (
                  <article key={proposal.id} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-lg font-bold text-slate-950">{proposal.project.title}</h2>
                          <span
                            className={`rounded-md px-2 py-1 text-xs font-medium ${
                              index === 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                            }`}
                          >
                            {index === 0 ? 'Accepted' : 'Pending'}
                          </span>
                        </div>
                        <p className="mt-2 text-sm text-slate-500">Client: {proposal.project.client.name}</p>
                      </div>
                    </div>

                    <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600">
                      <span className="inline-flex items-center gap-2">
                        <Euro className="h-4 w-4" />
                        {formatCurrency(proposal.proposedRate)}
                      </span>
                      <span className="inline-flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        Applied on {formatDate(proposal.createdAt)}
                      </span>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-3">
                      <Link
                        href={`/projects/${proposal.project.id}`}
                        className="inline-flex h-9 items-center justify-center rounded-md bg-slate-950 px-4 text-sm font-semibold text-white transition hover:bg-slate-800"
                      >
                        View Project
                      </Link>
                      <Link
                        href={`/messages?user=${proposal.project.client.id}`}
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-950 transition hover:bg-slate-50"
                      >
                        <MessageCircle className="h-4 w-4" />
                        Contact Client
                      </Link>
                    </div>
                  </article>
                ))
              ) : (
                <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                  No applications yet.
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {recommendedProjects.length > 0 ? (
                recommendedProjects.map((project) => (
                  <article key={project.id} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="max-w-2xl">
                        <h2 className="text-lg font-bold text-slate-950">{project.title}</h2>
                        <p className="mt-2 line-clamp-2 text-sm text-slate-500">{project.description}</p>
                      </div>
                      <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                        {project.category}
                      </span>
                    </div>

                    <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600">
                      <span className="inline-flex items-center gap-2">
                        <Euro className="h-4 w-4" />
                        {formatCurrency(project.budget)}
                      </span>
                      <span>{project.client.company || project.client.name || 'Client'}</span>
                      <span>{project._count.proposals} application{project._count.proposals !== 1 ? 's' : ''}</span>
                    </div>

                    <Link
                      href={`/projects/${project.id}`}
                      className="mt-4 inline-flex h-9 items-center justify-center gap-2 rounded-md bg-slate-950 px-4 text-sm font-semibold text-white transition hover:bg-slate-800"
                    >
                      View Project
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </article>
                ))
              ) : (
                <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                  No recommended projects yet.
                </div>
              )}
            </div>
          )}
        </div>

        <aside className="space-y-5">
          <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-bold text-slate-950">Complete your profile</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              A complete profile increases your chances of landing projects
            </p>

            <p className="mt-5 text-sm font-medium text-slate-950">Profile {profile.percent}% complete</p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200">
              <div className="h-full rounded-full bg-slate-950" style={{ width: `${profile.percent}%` }} />
            </div>

            <ul className="mt-4 space-y-2 text-sm">
              {profile.checklist.map((item) => (
                <li key={item.label} className={item.done ? 'text-emerald-600' : 'text-slate-400'}>
                  <span className="mr-2">&bull;</span>
                  {checklistLabels[item.label] || item.label}
                </li>
              ))}
            </ul>

            <Link
              href="/profile"
              className="mt-4 inline-flex h-9 w-full items-center justify-center rounded-md border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-950 transition hover:bg-slate-50"
            >
              Complete Profile
            </Link>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-bold text-slate-950">My Skills</h2>
            <div className="mt-6 flex flex-wrap gap-2">
              {skills.length > 0 ? (
                skills.map((skill) => (
                  <span key={skill} className="rounded-md bg-slate-950 px-2 py-1 text-xs font-bold text-white">
                    {skill}
                  </span>
                ))
              ) : (
                <p className="text-sm text-slate-500">No skills added yet.</p>
              )}
            </div>

            <Link
              href="/profile"
              className="mt-4 inline-flex h-9 w-full items-center justify-center rounded-md border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-950 transition hover:bg-slate-50"
            >
              Manage Skills
            </Link>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-bold text-slate-950">Recent Activity</h2>
            <div className="mt-6 space-y-4">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                  <TrendingUp className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-bold text-slate-950">Response rate</p>
                  <p className="text-xs text-slate-500">{proposals.length ? '95% within 24h' : 'No data yet'}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                  <MessageCircle className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-bold text-slate-950">Unread messages</p>
                  <p className="text-xs text-slate-500">3 new messages</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-100 text-violet-600">
                  <Star className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-bold text-slate-950">Latest review</p>
                  <p className="text-xs text-slate-500">
                    {averageRating ? `${averageRating.toFixed(1)}/5 stars` : 'Not rated yet'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
