'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import {
  Briefcase,
  Check,
  Clock,
  Euro,
  MapPin,
  MessageSquare,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { CategoryDropdown, mergeCategories, normalizeSearch } from '@/components/CategoryDropdown';

interface ProjectProposal {
  id: string;
  coverLetter: string;
  proposedRate: number;
  estimatedHours?: number | null;
  proposedDeadline?: string | null;
  createdAt: string;
  freelancer: {
    id: string;
    name?: string | null;
    email?: string | null;
    title?: string | null;
    hourlyRate?: number | null;
    location?: string | null;
  };
}

interface ProjectItem {
  id: string;
  title: string;
  description: string;
  budget: number;
  budgetType: string;
  duration?: string | null;
  skills?: string | null;
  status: string;
  category: string;
  createdAt: string;
  client: {
    id: string;
    name?: string | null;
    company?: string | null;
    role: string;
  };
  proposals?: ProjectProposal[];
  _count: {
    proposals: number;
  };
}

const formatBudget = (project: ProjectItem) => {
  const amount = project.budget.toLocaleString('en-US', {
    maximumFractionDigits: 0,
  });

  return project.budgetType === 'hourly' ? `EUR ${amount}/h` : `EUR ${amount}`;
};

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString('en-US', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

const getLevel = (proposalCount: number) => {
  if (proposalCount > 10) {
    return { label: 'Expert', className: 'bg-purple-100 text-purple-700' };
  }

  if (proposalCount > 4) {
    return { label: 'Intermediate', className: 'bg-blue-100 text-blue-700' };
  }

  return { label: 'Beginner', className: 'bg-emerald-100 text-emerald-700' };
};

export default function ProjectsPage() {
  const { data: session } = useSession();
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [savingProposalId, setSavingProposalId] = useState<string | null>(null);
  const [proposalMessage, setProposalMessage] = useState<{ projectId: string; text: string } | null>(null);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await fetch('/api/projects');
        if (response.ok) {
          const data: ProjectItem[] = await response.json();
          setProjects(data);
        }
      } catch (error) {
        console.error('Failed to fetch projects:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProjects();
  }, []);

  const handleProposalAction = async (
    projectId: string,
    proposalId: string,
    action: 'accept' | 'reject'
  ) => {
    setSavingProposalId(proposalId);
    setProposalMessage(null);

    try {
      const response = await fetch(`/api/projects/${projectId}/proposals/${proposalId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ action }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setProposalMessage({ projectId, text: data?.message || 'Failed to update proposal.' });
        return;
      }

      if (data?.project) {
        setProjects((previous) =>
          previous.map((project) => (project.id === projectId ? data.project : project))
        );
      }

      setProposalMessage({ projectId, text: action === 'accept' ? 'Proposal accepted.' : 'Proposal rejected.' });
      setTimeout(() => setProposalMessage(null), 3000);
    } catch (error) {
      console.error('Failed to manage proposal:', error);
      setProposalMessage({ projectId, text: 'Failed to update proposal due to a network error.' });
    } finally {
      setSavingProposalId(null);
    }
  };

  const categories = useMemo(
    () => mergeCategories(projects.map((project) => project.category)),
    [projects]
  );

  const filteredProjects = useMemo(() => {
    const normalizedSearch = normalizeSearch(searchTerm.trim());
    const selected = normalizeSearch(categoryFilter);

    return projects.filter((project) => {
      const searchableText = normalizeSearch(
        [project.title, project.description, project.skills, project.category].join(' ')
      );
      const matchesSearch =
        !normalizedSearch ||
        searchableText.includes(normalizedSearch);

      const matchesCategory = !selected || searchableText.includes(selected);

      return matchesSearch && matchesCategory;
    });
  }, [categoryFilter, projects, searchTerm]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-slate-950">
            <Briefcase className="h-6 w-6 animate-spin text-white" />
          </div>
          <p className="text-slate-600">Loading projects...</p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-4xl font-bold tracking-tight">Browse Projects</h1>
            <p className="mt-3 text-lg text-slate-600">
              Find the perfect project among {filteredProjects.length} available opportunities
            </p>
          </div>

          {session?.user?.role === 'CLIENT' && (
            <Link
              href="/projects/new"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-slate-950 px-5 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              <Plus className="h-4 w-4" />
              Post a Project
            </Link>
          )}
        </div>

        <section className="mb-10 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <div className="grid gap-5 md:grid-cols-2">
            <label className="relative block">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search projects..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                className="h-11 w-full rounded-lg border-0 bg-slate-100 pl-13 pr-4 text-sm text-slate-950 outline-none transition placeholder:text-slate-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
              />
            </label>

            <CategoryDropdown
              categories={categories}
              value={categoryFilter}
              onChange={setCategoryFilter}
            />
          </div>
        </section>

        <p className="mb-5 text-base text-slate-700">
          {filteredProjects.length} project{filteredProjects.length !== 1 ? 's' : ''} found
        </p>

        <div className="space-y-5">
          {filteredProjects.length > 0 ? (
            filteredProjects.map((project) => {
              const level = getLevel(project._count.proposals);
              const isOwner = session?.user?.id === project.client.id;
              const ownerProposals = project.proposals ?? [];
              const canManageProposals = isOwner && project.status === 'OPEN';

              return (
                <article
                  key={project.id}
                  className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition hover:border-slate-300"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="text-2xl font-bold tracking-tight text-slate-950">{project.title}</h2>
                    {isOwner ? (
                      <span className="rounded-lg bg-slate-950 px-3 py-1 text-xs font-semibold text-white">
                        Your project
                      </span>
                    ) : null}
                    <span className={`rounded-lg px-3 py-1 text-xs font-semibold ${level.className}`}>
                      {level.label}
                    </span>
                    <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                      {project.status.toLowerCase().replace('_', ' ')}
                    </span>
                  </div>

                  <p className="mt-4 text-lg leading-8 text-slate-600">{project.description}</p>

                  <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3 text-base text-slate-600">
                    <span className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-sm font-semibold text-slate-950">
                      {project.category}
                    </span>
                    <span className="inline-flex items-center gap-2 font-semibold text-blue-600">
                      <Euro className="h-5 w-5 text-slate-500" />
                      {formatBudget(project)}
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <MapPin className="h-5 w-5 text-slate-500" />
                      Remote
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <MessageSquare className="h-5 w-5 text-slate-500" />
                      {project._count.proposals} proposal{project._count.proposals !== 1 ? 's' : ''}
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <Clock className="h-5 w-5 text-slate-500" />
                      Published on {formatDate(project.createdAt)}
                    </span>
                  </div>

                  <div className="mt-6 flex flex-col gap-4 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-base text-slate-700">
                      By{' '}
                      <span className="font-bold text-slate-950">
                        {project.client.company || project.client.name || 'Client'}
                      </span>
                    </p>

                    <div className="flex flex-col gap-3 sm:flex-row">
                      <Link
                        href={`/projects/${project.id}`}
                        className="inline-flex h-11 items-center justify-center rounded-lg border border-slate-200 bg-white px-5 text-sm font-bold text-slate-950 transition hover:bg-slate-50"
                      >
                        View Details
                      </Link>
                      {isOwner ? (
                        <a
                          href={`#project-proposals-${project.id}`}
                          className="inline-flex h-11 items-center justify-center rounded-lg bg-slate-950 px-5 text-sm font-bold text-white transition hover:bg-slate-800"
                        >
                          Manage Proposals
                        </a>
                      ) : (
                        <Link
                          href={`/projects/${project.id}`}
                          className="inline-flex h-11 items-center justify-center rounded-lg bg-slate-950 px-5 text-sm font-bold text-white transition hover:bg-slate-800"
                        >
                          Apply Now
                        </Link>
                      )}
                    </div>
                  </div>

                  {isOwner ? (
                    <section
                      id={`project-proposals-${project.id}`}
                      className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h3 className="text-lg font-bold text-slate-950">Proposals</h3>
                          <p className="mt-1 text-sm text-slate-600">
                            Review applicants for your posted project.
                          </p>
                        </div>
                        {!canManageProposals ? (
                          <span className="rounded-md bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700">
                            Project already in progress
                          </span>
                        ) : null}
                      </div>

                      {proposalMessage?.projectId === project.id ? (
                        <p className="mt-4 rounded-md bg-white px-3 py-2 text-sm font-semibold text-slate-700">
                          {proposalMessage.text}
                        </p>
                      ) : null}

                      <div className="mt-5 space-y-3">
                        {ownerProposals.length > 0 ? (
                          ownerProposals.map((proposal) => (
                            <article key={proposal.id} className="rounded-lg border border-slate-200 bg-white p-4">
                              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <Link
                                      href={`/freelancers/${proposal.freelancer.id}`}
                                      className="font-bold text-slate-950 transition hover:text-blue-600"
                                    >
                                      {proposal.freelancer.name || 'Freelancer'}
                                    </Link>
                                    {proposal.freelancer.title ? (
                                      <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-bold text-slate-600">
                                        {proposal.freelancer.title}
                                      </span>
                                    ) : null}
                                  </div>
                                  <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">
                                    {proposal.coverLetter}
                                  </p>
                                  <div className="mt-3 flex flex-wrap gap-4 text-xs font-semibold text-slate-500">
                                    <span>{proposal.proposedRate}EUR proposed</span>
                                    {proposal.estimatedHours ? <span>{proposal.estimatedHours} hours</span> : null}
                                    {proposal.freelancer.location ? <span>{proposal.freelancer.location}</span> : null}
                                    <span>Submitted on {formatDate(proposal.createdAt)}</span>
                                  </div>
                                </div>

                                <div className="flex shrink-0 gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleProposalAction(project.id, proposal.id, 'accept')}
                                    disabled={!canManageProposals || savingProposalId === proposal.id}
                                    className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-emerald-600 px-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                                  >
                                    <Check className="h-4 w-4" />
                                    Accept
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleProposalAction(project.id, proposal.id, 'reject')}
                                    disabled={!canManageProposals || savingProposalId === proposal.id}
                                    className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                                  >
                                    <X className="h-4 w-4" />
                                    Reject
                                  </button>
                                </div>
                              </div>
                            </article>
                          ))
                        ) : (
                          <div className="rounded-lg border border-dashed border-slate-200 bg-white p-5 text-sm text-slate-600">
                            No proposals have been submitted for this project yet.
                          </div>
                        )}
                      </div>
                    </section>
                  ) : null}
                </article>
              );
            })
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
              <Briefcase className="mx-auto mb-4 h-12 w-12 text-slate-400" />
              <h2 className="mb-2 text-lg font-bold text-slate-950">No projects found</h2>
              <p className="text-slate-600">Try adjusting your search or filters.</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
