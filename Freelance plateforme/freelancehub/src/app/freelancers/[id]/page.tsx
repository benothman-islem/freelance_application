'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import type { ReactNode } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  Briefcase,
  Calendar,
  CheckCircle2,
  Euro,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Star,
} from 'lucide-react';

interface PortfolioItem {
  title: string;
  description: string;
  url: string;
}

interface FreelancerContract {
  id: string;
  terms: string;
  startDate: string;
  endDate: string | null;
  rate: number;
  status: string;
  project: {
    id: string;
    title: string;
    category: string;
    description: string;
  };
  client: {
    id: string;
    name: string | null;
    company: string | null;
  };
}

interface FreelancerReview {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  reviewer: {
    name: string | null;
    company: string | null;
  };
}

interface FreelancerProposal {
  id: string;
  createdAt: string;
  proposedRate: number;
  project: {
    id: string;
    title: string;
    category: string;
    status: string;
  };
}

interface FreelancerProfile {
  id: string;
  name: string | null;
  email: string | null;
  avatar: string | null;
  bio: string | null;
  location: string | null;
  website: string | null;
  phone: string | null;
  title: string | null;
  skills: string[];
  experience: string | null;
  hourlyRate: number | null;
  portfolio: PortfolioItem[];
  createdAt: string;
  freelancerContracts: FreelancerContract[];
  proposals: FreelancerProposal[];
  receivedReviews: FreelancerReview[];
  stats: {
    averageRating: number;
    reviewCount: number;
    completedProjects: number;
    activeContracts: number;
    totalProjects: number;
    proposalCount: number;
  };
}

function initials(name?: string | null) {
  return (name || 'Freelancer')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function formatDate(value?: string | null) {
  if (!value) return 'Present';

  return new Date(value).toLocaleDateString('en-GB', {
    month: 'short',
    year: 'numeric',
  });
}

function formatRate(value?: number | null) {
  if (!value) return 'On request';

  return `${value.toLocaleString('en-US', { maximumFractionDigits: 0 })}EUR/h`;
}

function getExperienceLabel(profile: FreelancerProfile) {
  if (profile.experience) return profile.experience;
  if (profile.stats.completedProjects >= 10) return 'Senior freelancer';
  if (profile.stats.completedProjects >= 3) return 'Confirmed freelancer';
  return 'Emerging freelancer';
}

function statusBadge(status: string) {
  if (status === 'COMPLETED') return 'bg-emerald-100 text-emerald-700';
  if (status === 'ACTIVE') return 'bg-blue-100 text-blue-700';
  if (status === 'PENDING') return 'bg-amber-100 text-amber-700';

  return 'bg-slate-100 text-slate-700';
}

export default function FreelancerProfilePage() {
  const params = useParams();
  const freelancerId = params.id as string;
  const [profile, setProfile] = useState<FreelancerProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadFreelancer() {
      try {
        const response = await fetch(`/api/freelancers/${freelancerId}`);
        if (response.ok) {
          const data: FreelancerProfile = await response.json();
          setProfile(data);
        } else {
          setProfile(null);
        }
      } catch (error) {
        console.error('Failed to load freelancer profile:', error);
        setProfile(null);
      } finally {
        setIsLoading(false);
      }
    }

    loadFreelancer();
  }, [freelancerId]);

  const displayName = profile?.name || 'Freelancer';

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-blue-600">
            <Briefcase className="h-6 w-6 animate-pulse text-white" />
          </div>
          <p className="text-slate-600">Loading freelancer profile...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-950">
        <div className="mx-auto max-w-4xl">
          <Link href="/freelancers" className="inline-flex items-center gap-2 rounded-md bg-slate-100 px-3 py-2 text-sm font-bold text-slate-950 transition hover:bg-slate-200">
            <ArrowLeft className="h-4 w-4" />
            Back to freelancers
          </Link>
          <div className="mt-8 rounded-xl border border-slate-200 bg-white p-12 text-center shadow-sm">
            <AlertCircle className="mx-auto mb-4 h-12 w-12 text-slate-400" />
            <h1 className="text-lg font-bold text-slate-950">Freelancer not found</h1>
            <p className="mt-2 text-slate-600">This profile does not exist or is no longer available.</p>
          </div>
        </div>
      </main>
    );
  }

  const completedContracts = profile.freelancerContracts.filter((contract) => contract.status === 'COMPLETED');
  const visibleContracts = completedContracts.length ? completedContracts : profile.freelancerContracts;
  const availability = profile.stats.activeContracts > 0
    ? { label: 'In project', className: 'bg-amber-100 text-amber-700' }
    : { label: 'Available', className: 'bg-emerald-100 text-emerald-700' };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link href="/freelancers" className="inline-flex items-center gap-2 rounded-md bg-slate-100 px-3 py-2 text-sm font-bold text-slate-950 transition hover:bg-slate-200">
          <ArrowLeft className="h-4 w-4" />
          Back to freelancers
        </Link>

        <section className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex min-w-0 items-center gap-5">
              <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-slate-100 text-3xl font-bold text-slate-950">
                {initials(profile.name)}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-3xl font-bold tracking-tight text-slate-950">{displayName}</h1>
                  <span className={`rounded-md px-2 py-1 text-xs font-bold ${availability.className}`}>
                    {availability.label}
                  </span>
                </div>
                <p className="mt-2 text-xl font-semibold text-slate-600">{profile.title || 'Freelance specialist'}</p>
                <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-600">
                  <span className="inline-flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    {profile.location || 'Remote'}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <Euro className="h-4 w-4" />
                    {formatRate(profile.hourlyRate)}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <Award className="h-4 w-4" />
                    {getExperienceLabel(profile)}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <Metric label="Rating" value={profile.stats.averageRating ? `${profile.stats.averageRating}/5` : 'New'} />
              <Metric label="Reviews" value={String(profile.stats.reviewCount)} />
              <Metric label="Projects" value={String(profile.stats.completedProjects)} />
            </div>
          </div>
        </section>

        <div className="mt-8 grid gap-8 lg:grid-cols-[340px_minmax(0,1fr)]">
          <aside className="space-y-6">
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-950">Contact</h2>
              <div className="mt-5 space-y-4 text-sm">
                <ContactRow icon={<Mail className="h-4 w-4" />} label="Email" value={profile.email || 'Not provided'} href={profile.email ? `mailto:${profile.email}` : undefined} />
                <ContactRow icon={<Phone className="h-4 w-4" />} label="Phone" value={profile.phone || 'Not provided'} href={profile.phone ? `tel:${profile.phone}` : undefined} />
                <ContactRow icon={<Globe className="h-4 w-4" />} label="Website" value={profile.website || 'Not provided'} href={profile.website || undefined} />
                <ContactRow icon={<MapPin className="h-4 w-4" />} label="Location" value={profile.location || 'Remote'} />
              </div>
              <button
                type="button"
                className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-blue-600 px-4 text-sm font-bold text-white transition hover:bg-blue-700"
              >
                <MessageSquare className="h-4 w-4" />
                Contact Freelancer
              </button>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-950">Key Details</h2>
              <dl className="mt-5 space-y-4 text-sm">
                <InfoRow label="Hourly rate" value={formatRate(profile.hourlyRate)} />
                <InfoRow label="Experience" value={getExperienceLabel(profile)} />
                <InfoRow label="Member since" value={formatDate(profile.createdAt)} />
                <InfoRow label="Active contracts" value={String(profile.stats.activeContracts)} />
              </dl>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-950">Skills</h2>
              <div className="mt-5 flex flex-wrap gap-2">
                {profile.skills.length > 0 ? (
                  profile.skills.map((skill) => (
                    <span key={skill} className="rounded-md bg-slate-100 px-3 py-1 text-xs font-bold text-slate-950">
                      {skill}
                    </span>
                  ))
                ) : (
                  <p className="text-sm text-slate-600">No skills added yet.</p>
                )}
              </div>
            </section>
          </aside>

          <div className="space-y-6">
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-blue-600">Professional profile</p>
              <h2 className="mt-2 text-2xl font-bold text-slate-950">About</h2>
              <p className="mt-5 whitespace-pre-line text-sm leading-7 text-slate-700">
                {profile.bio || 'This freelancer has not added a detailed bio yet.'}
              </p>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-blue-600">CV experience</p>
                  <h2 className="mt-2 text-2xl font-bold text-slate-950">Project Experience</h2>
                </div>
                <span className="rounded-md bg-slate-100 px-3 py-1 text-sm font-bold text-slate-700">
                  {visibleContracts.length} project{visibleContracts.length !== 1 ? 's' : ''}
                </span>
              </div>

              <div className="mt-6 space-y-5">
                {visibleContracts.length > 0 ? (
                  visibleContracts.map((contract) => (
                    <article key={contract.id} className="border-l-2 border-slate-200 pl-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h3 className="text-lg font-bold text-slate-950">{contract.project.title}</h3>
                          <p className="mt-1 text-sm text-slate-600">
                            {contract.client.company || contract.client.name || 'Client'} - {contract.project.category}
                          </p>
                        </div>
                        <span className={`rounded-md px-2 py-1 text-xs font-bold ${statusBadge(contract.status)}`}>
                          {contract.status.toLowerCase().replace('_', ' ')}
                        </span>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-4 text-xs font-semibold text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {formatDate(contract.startDate)} - {formatDate(contract.endDate)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Euro className="h-3.5 w-3.5" />
                          {formatRate(contract.rate)}
                        </span>
                      </div>
                      <p className="mt-3 text-sm leading-6 text-slate-700">
                        {contract.terms || contract.project.description}
                      </p>
                    </article>
                  ))
                ) : (
                  <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-6 text-sm text-slate-600">
                    No project experience has been published yet.
                  </div>
                )}
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-blue-600">Work samples</p>
                  <h2 className="mt-2 text-2xl font-bold text-slate-950">Portfolio</h2>
                </div>
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {profile.portfolio.length > 0 ? (
                  profile.portfolio.map((item) => (
                    <article key={`${item.title}-${item.url}`} className="rounded-lg border border-slate-200 p-4">
                      <h3 className="font-bold text-slate-950">{item.title}</h3>
                      {item.description ? (
                        <p className="mt-2 text-sm leading-6 text-slate-600">{item.description}</p>
                      ) : null}
                      {item.url ? (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-blue-600 transition hover:text-blue-700"
                        >
                          View work
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      ) : null}
                    </article>
                  ))
                ) : (
                  <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-6 text-sm text-slate-600 md:col-span-2">
                    No portfolio items have been added yet.
                  </div>
                )}
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-blue-600">Client feedback</p>
                  <h2 className="mt-2 text-2xl font-bold text-slate-950">Reviews</h2>
                </div>
                <span className="inline-flex items-center gap-2 rounded-md bg-slate-100 px-3 py-1 text-sm font-bold text-slate-950">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {profile.stats.averageRating ? profile.stats.averageRating : 'New'}
                </span>
              </div>

              <div className="mt-6 space-y-4">
                {profile.receivedReviews.length > 0 ? (
                  profile.receivedReviews.map((review) => (
                    <article key={review.id} className="rounded-lg border border-slate-200 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="font-bold text-slate-950">
                          {review.reviewer.company || review.reviewer.name || 'Client'}
                        </p>
                        <span className="inline-flex items-center gap-1 text-sm font-bold text-slate-950">
                          <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                          {review.rating}/5
                        </span>
                      </div>
                      <p className="mt-3 text-sm leading-6 text-slate-700">{review.comment}</p>
                    </article>
                  ))
                ) : (
                  <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-6 text-sm text-slate-600">
                    No client reviews yet.
                  </div>
                )}
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-blue-600">Recent activity</p>
                  <h2 className="mt-2 text-2xl font-bold text-slate-950">Recent Proposals</h2>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                {profile.proposals.length > 0 ? (
                  profile.proposals.map((proposal) => (
                    <Link
                      key={proposal.id}
                      href={`/projects/${proposal.project.id}`}
                      className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 p-4 text-sm transition hover:bg-slate-50"
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-bold text-slate-950">{proposal.project.title}</span>
                        <span className="mt-1 inline-flex items-center gap-2 text-xs text-slate-500">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {proposal.project.category} - {proposal.project.status.toLowerCase().replace('_', ' ')}
                        </span>
                      </span>
                      <span className="shrink-0 font-bold text-blue-600">{formatRate(proposal.proposedRate)}</span>
                    </Link>
                  ))
                ) : (
                  <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-6 text-sm text-slate-600">
                    No recent proposals are visible.
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-24 rounded-lg bg-slate-100 px-4 py-3">
      <p className="text-lg font-bold text-slate-950">{value}</p>
      <p className="mt-1 text-xs font-semibold text-slate-500">{label}</p>
    </div>
  );
}

function ContactRow({
  icon,
  label,
  value,
  href,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  href?: string;
}) {
  const content = (
    <>
      <span className="text-slate-500">{icon}</span>
      <span className="min-w-0">
        <span className="block text-xs font-semibold text-slate-500">{label}</span>
        <span className="block truncate font-bold text-slate-950">{value}</span>
      </span>
    </>
  );

  if (href) {
    return (
      <a href={href} className="grid grid-cols-[20px_minmax(0,1fr)] items-center gap-3 transition hover:text-blue-600">
        {content}
      </a>
    );
  }

  return <div className="grid grid-cols-[20px_minmax(0,1fr)] items-center gap-3">{content}</div>;
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-slate-600">{label}</dt>
      <dd className="text-right font-bold text-slate-950">{value}</dd>
    </div>
  );
}
