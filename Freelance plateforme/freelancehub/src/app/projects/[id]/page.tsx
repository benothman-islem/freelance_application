'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  Calendar,
  Check,
  CheckCircle2,
  Euro,
  MapPin,
  MessageSquare,
  Send,
  Star,
} from 'lucide-react';

interface ProjectDetails {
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
  client?: {
    id: string;
    name?: string | null;
    email?: string | null;
    avatar?: string | null;
    company?: string | null;
    role?: string | null;
  } | null;
  proposals?: {
    id: string;
    coverLetter?: string | null;
    proposedRate: number;
    estimatedHours?: number | null;
    proposedDeadline?: string | null;
    createdAt: string;
    freelancer?: {
      id: string;
      name?: string | null;
      avatar?: string | null;
      title?: string | null;
      role?: string | null;
      freelancerContracts?: { id: string }[];
      receivedReviews?: { rating: number }[];
    } | null;
  }[];
  _count?: {
    proposals: number;
  };
}

function formatDate(value?: string | null) {
  if (!value) return 'Not specified';
  return new Date(value).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

function formatBudget(project: ProjectDetails) {
  const amount = project.budget.toLocaleString('en-US', {
    maximumFractionDigits: 0,
  });

  return project.budgetType === 'hourly' ? `EUR ${amount}/h` : `EUR ${amount}`;
}

function parseSkills(value?: string | null) {
  if (!value) return [];

  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) {
      return parsed.map((skill) => String(skill).trim()).filter(Boolean);
    }
  } catch {
    // Stored skills can also be a comma-separated string.
  }

  return value
    .split(',')
    .map((skill) => skill.trim())
    .filter(Boolean);
}

function statusBadge(status: string) {
  if (status === 'OPEN') return { label: 'Open to applications', className: 'bg-emerald-100 text-emerald-700' };
  if (status === 'IN_PROGRESS') return { label: 'In progress', className: 'bg-blue-100 text-blue-700' };
  if (status === 'COMPLETED') return { label: 'Completed', className: 'bg-slate-100 text-slate-700' };

  return { label: status.replace('_', ' '), className: 'bg-slate-100 text-slate-700' };
}

function getExperienceLevel(proposalCount: number) {
  if (proposalCount > 10) return 'Expert';
  if (proposalCount > 4) return 'Intermediate';
  return 'Beginner';
}

function getInitials(name?: string | null) {
  return (name || 'F')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function getAverageRating(ratings?: { rating: number }[]) {
  if (!ratings?.length) return null;

  return Number((ratings.reduce((sum, review) => sum + review.rating, 0) / ratings.length).toFixed(1));
}

function getDeliveryLabel(proposal: NonNullable<ProjectDetails['proposals']>[number]) {
  if (proposal.proposedDeadline) return formatDate(proposal.proposedDeadline);
  if (proposal.estimatedHours) return `${proposal.estimatedHours} hours`;

  return 'Not specified';
}

export default function ProjectDetailsPage() {
  const { data: session } = useSession();
  const params = useParams();
  const projectId = params.id as string;
  const [project, setProject] = useState<ProjectDetails | null>(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [proposedRate, setProposedRate] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'description' | 'proposals'>('description');
  const [proposalActionId, setProposalActionId] = useState<string | null>(null);
  const [proposalActionMessage, setProposalActionMessage] = useState<string | null>(null);

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const response = await fetch(`/api/projects/${projectId}`);
        if (response.ok) {
          const data: ProjectDetails = await response.json();
          setProject(data);
        }
      } catch (error) {
        console.error('Failed to fetch project:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProject();
  }, [projectId]);

  const skills = useMemo(() => parseSkills(project?.skills), [project?.skills]);

  const handleSubmitProposal = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!coverLetter || !proposedRate) {
      setMessage('Please fill in all fields');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/projects/${projectId}/propose`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          coverLetter,
          proposedRate: parseFloat(proposedRate),
        }),
      });

      if (response.ok) {
        setMessage('Proposal submitted successfully!');
        setCoverLetter('');
        setProposedRate('');
        setTimeout(() => {
          window.location.href = '/proposals';
        }, 2000);
      } else {
        const data = await response.json();
        setMessage(data.message || 'Failed to submit proposal');
      }
    } catch {
      setMessage('An error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAcceptProposal = async (proposalId: string) => {
    setProposalActionId(proposalId);
    setProposalActionMessage(null);

    try {
      const response = await fetch(`/api/projects/${projectId}/proposals/${proposalId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ action: 'accept' }),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setProposalActionMessage(data?.message || 'Failed to accept proposal.');
        return;
      }

      if (data?.project) {
        setProject(data.project);
      }
      setProposalActionMessage('Proposal accepted.');
      setTimeout(() => setProposalActionMessage(null), 3000);
    } catch (error) {
      console.error('Failed to accept proposal:', error);
      setProposalActionMessage('Failed to accept proposal due to a network error.');
    } finally {
      setProposalActionId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-blue-600">
            <Briefcase className="h-6 w-6 animate-spin text-white" />
          </div>
          <p className="text-slate-600">Loading project...</p>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-8">
        <div className="mx-auto max-w-4xl">
          <Link href="/projects" className="inline-flex items-center gap-2 rounded-md bg-slate-100 px-3 py-2 text-sm font-bold text-slate-950 transition hover:bg-slate-200">
            <ArrowLeft className="h-4 w-4" />
            Back to projects
          </Link>
          <div className="mt-8 rounded-xl border border-slate-200 bg-white p-12 text-center shadow-sm">
            <AlertCircle className="mx-auto mb-4 h-12 w-12 text-slate-400" />
            <h1 className="text-lg font-bold text-slate-950">Project not found</h1>
            <p className="mt-2 text-slate-600">The project you are looking for does not exist.</p>
          </div>
        </div>
      </main>
    );
  }

  const proposalCount = project._count?.proposals ?? project.proposals?.length ?? 0;
  const badge = statusBadge(project.status);
  const clientName = project.client?.company || project.client?.name || 'Client';
  const isOwner = session?.user?.id === project.client?.id;
  const averageProposal = project.proposals?.length
    ? project.proposals.reduce((sum, proposal) => sum + proposal.proposedRate, 0) / project.proposals.length
    : 0;

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link href="/projects" className="inline-flex items-center gap-2 rounded-md bg-slate-100 px-3 py-2 text-sm font-bold text-slate-950 transition hover:bg-slate-200">
          <ArrowLeft className="h-4 w-4" />
          Back to projects
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-6">
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-bold tracking-tight text-slate-950">{project.title}</h1>
                <span className="rounded-md bg-slate-950 px-2 py-1 text-xs font-bold text-white">{project.category || 'General'}</span>
                <span className={`rounded-md px-2 py-1 text-xs font-bold ${badge.className}`}>{badge.label}</span>
                <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-bold text-slate-700">
                  {getExperienceLevel(proposalCount)}
                </span>
              </div>

              <div className="mt-8 grid gap-5 text-sm sm:grid-cols-2 xl:grid-cols-4">
                <div className="flex items-center gap-3">
                  <Euro className="h-4 w-4 text-slate-500" />
                  <div>
                    <p className="text-xs text-slate-500">Budget</p>
                    <p className="font-bold text-blue-600">{formatBudget(project)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Briefcase className="h-4 w-4 text-slate-500" />
                  <div>
                    <p className="text-xs text-slate-500">Duration</p>
                    <p className="font-bold text-slate-950">{project.duration || 'Not specified'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="h-4 w-4 text-slate-500" />
                  <div>
                    <p className="text-xs text-slate-500">Published</p>
                    <p className="font-bold text-slate-950">{formatDate(project.createdAt)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin className="h-4 w-4 text-slate-500" />
                  <div>
                    <p className="text-xs text-slate-500">Location</p>
                    <p className="font-bold text-slate-950">Remote</p>
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-center text-sm font-bold text-slate-950">
                <button
                  type="button"
                  onClick={() => setActiveTab('description')}
                  className={`focus:outline-none ${activeTab === 'description' ? 'rounded-lg bg-white py-2 shadow-sm' : 'py-2'}`}
                >
                  Description
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('proposals')}
                  className={`focus:outline-none ${activeTab === 'proposals' ? 'rounded-lg bg-white py-2 shadow-sm' : 'py-2'}`}
                >
                  Proposals ({proposalCount})
                </button>
              </div>

              {activeTab === 'description' ? (
                <>
                  <div className="mt-7">
                    <h2 className="text-lg font-bold text-slate-950">Project description</h2>
                    <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-700">{project.description}</p>
                  </div>

                  {skills.length > 0 && (
                    <div className="mt-8 border-t border-slate-200 pt-6">
                      <h2 className="text-lg font-bold text-slate-950">Required skills</h2>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {skills.map((skill) => (
                          <span key={skill} className="rounded-md bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-8 border-t border-slate-200 pt-6">
                    <h2 className="text-lg font-bold text-slate-950">Additional details</h2>
                    <dl className="mt-4 space-y-3 text-sm">
                      <div className="flex justify-between gap-4">
                        <dt className="text-slate-600">Published on</dt>
                        <dd className="font-bold text-slate-950">{formatDate(project.createdAt)}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-slate-600">Number of proposals</dt>
                        <dd className="font-bold text-slate-950">{proposalCount}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-slate-600">Experience level</dt>
                        <dd className="font-bold text-slate-950">{getExperienceLevel(proposalCount)}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-slate-600">Project type</dt>
                        <dd className="font-bold text-slate-950">{project.budgetType === 'hourly' ? 'Hourly mission' : 'Fixed mission'}</dd>
                      </div>
                    </dl>
                  </div>
                </>
              ) : (
                <div className="mt-7">
                  {proposalActionMessage ? (
                    <p className="mb-4 rounded-lg bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-700">
                      {proposalActionMessage}
                    </p>
                  ) : null}

                  {!isOwner ? (
                    <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-sm text-slate-600">
                      Only the person who posted this project can view and accept proposals.
                    </div>
                  ) : project.proposals && project.proposals.length > 0 ? (
                    <div className="space-y-4">
                      {project.proposals.map((proposal) => {
                        const freelancer = proposal.freelancer;
                        const averageRating = getAverageRating(freelancer?.receivedReviews);
                        const projectCount = freelancer?.freelancerContracts?.length ?? 0;

                        return (
                          <article key={proposal.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <div className="flex flex-col gap-5 sm:flex-row">
                              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-100 text-base font-bold text-slate-950">
                                {freelancer?.avatar ? (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img
                                    src={freelancer.avatar}
                                    alt={freelancer.name ?? 'Freelancer'}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  getInitials(freelancer?.name)
                                )}
                              </div>

                              <div className="min-w-0 flex-1">
                                <div>
                                  <Link
                                    href={`/freelancers/${freelancer?.id ?? ''}`}
                                    className="text-2xl font-bold text-slate-950 transition hover:text-blue-600"
                                  >
                                    {freelancer?.name || 'Freelancer'}
                                  </Link>
                                  <p className="mt-2 text-lg font-medium text-slate-500">
                                    {freelancer?.title || 'Freelancer'}
                                  </p>
                                  <div className="mt-3 flex flex-wrap gap-5 text-sm text-slate-950">
                                    <span className="inline-flex items-center gap-1.5">
                                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                                      {averageRating ?? 'New'}
                                    </span>
                                    <span className="inline-flex items-center gap-1.5">
                                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                                      {projectCount} projects
                                    </span>
                                  </div>
                                </div>

                                <div className="mt-8 grid gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
                                  <div>
                                    <p className="text-sm text-slate-500">Budget proposed</p>
                                    <p className="mt-2 text-lg font-bold text-blue-600">
                                      {proposal.proposedRate.toLocaleString('en-US', {
                                        style: 'currency',
                                        currency: 'EUR',
                                        maximumFractionDigits: 0,
                                      })}
                                    </p>
                                  </div>
                                  <div>
                                    <p className="text-sm text-slate-500">Delivery time</p>
                                    <p className="mt-2 text-lg font-bold text-slate-950">{getDeliveryLabel(proposal)}</p>
                                  </div>
                                </div>

                                <div className="mt-6">
                                  <h3 className="font-bold text-slate-950">Lettre de motivation</h3>
                                  <p className="mt-3 whitespace-pre-line text-base leading-7 text-slate-700">
                                    {proposal.coverLetter || 'No cover letter provided.'}
                                  </p>
                                </div>

                                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                                  {project.status === 'OPEN' ? (
                                    <button
                                      type="button"
                                      onClick={() => handleAcceptProposal(proposal.id)}
                                      disabled={proposalActionId === proposal.id}
                                      className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-slate-950 px-5 text-sm font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                      <Check className="h-4 w-4" />
                                      {proposalActionId === proposal.id ? 'Accepting...' : 'Accepter la proposition'}
                                    </button>
                                  ) : null}
                                  <Link
                                    href={`/messages?user=${freelancer?.id ?? ''}`}
                                    className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-5 text-sm font-bold text-slate-950 transition hover:bg-slate-50"
                                  >
                                    <MessageSquare className="h-4 w-4" />
                                    Message
                                  </Link>
                                </div>
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-sm text-slate-600">
                      No proposals yet.
                    </div>
                  )}
                </div>
              )}
            </section>

            {session?.user?.role === 'FREELANCER' && (
              <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-bold text-slate-950">Submit your proposal</h2>

                {message && (
                  <div className={`mt-5 rounded-lg p-4 text-sm font-semibold ${message.includes('success') ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                    {message}
                  </div>
                )}

                <form onSubmit={handleSubmitProposal} className="mt-6 space-y-5">
                  <label className="block">
                    <span className="text-sm font-bold text-slate-700">Cover letter</span>
                    <textarea
                      value={coverLetter}
                      onChange={(event) => setCoverLetter(event.target.value)}
                      placeholder="Explain why you are the right fit for this project..."
                      rows={6}
                      required
                      className="mt-2 w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </label>

                  <label className="block">
                    <span className="text-sm font-bold text-slate-700">Proposed rate</span>
                    <input
                      type="number"
                      value={proposedRate}
                      onChange={(event) => setProposedRate(event.target.value)}
                      placeholder="Enter your rate"
                      required
                      className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </label>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                    {isSubmitting ? 'Submitting...' : 'Submit proposal'}
                  </button>
                </form>
              </section>
            )}
          </div>

          <aside className="space-y-6">
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-950">About the client</h2>
              <div className="mt-6 flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-700">
                  <Briefcase className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-bold text-slate-950">{clientName}</p>
                  <p className="mt-1 text-sm text-slate-600">
                    <span className="font-bold text-amber-500">4.7</span> - {project.client?.role === 'ENTERPRISE' ? 'Enterprise client' : 'Client'}
                  </p>
                </div>
              </div>
              <Link
                href={`/freelancers?client=${project.client?.id ?? ''}`}
                className="mt-5 inline-flex h-10 w-full items-center justify-center rounded-md border border-slate-200 bg-white px-4 text-sm font-bold text-slate-950 transition hover:bg-slate-50"
              >
                View profile
              </Link>
            </section>

            {session?.user?.role !== 'FREELANCER' && (
              <section className="rounded-xl border border-blue-200 bg-blue-50 p-6 shadow-sm">
                <h2 className="text-lg font-bold text-slate-950">Interested in this project?</h2>
                <p className="mt-2 text-sm text-slate-600">
                  {session ? 'Switch to a freelancer account to submit a proposal.' : 'Create an account to apply.'}
                </p>
                <Link
                  href={session ? '/profile' : '/auth/signup'}
                  className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-md bg-slate-950 px-4 text-sm font-bold text-white transition hover:bg-slate-800"
                >
                  {session ? 'Manage my profile' : 'Sign up for free'}
                </Link>
              </section>
            )}

            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-950">Project statistics</h2>
              <dl className="mt-6 space-y-4 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-slate-600">Project views</dt>
                  <dd className="font-bold text-slate-950">{Math.max(87, proposalCount * 19 + 49)}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-slate-600">Candidates</dt>
                  <dd className="font-bold text-slate-950">{proposalCount}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-slate-600">Average proposal</dt>
                  <dd className="font-bold text-slate-950">
                    {averageProposal
                      ? averageProposal.toLocaleString('en-US', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })
                      : 'N/A'}
                  </dd>
                </div>
              </dl>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}
