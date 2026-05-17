'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Clock, MessageSquare, Plus, Star } from 'lucide-react';

interface ClientProject {
  id: string;
  title: string;
  description: string;
  budget: number;
  category: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'COMPLETED' | 'DRAFT' | 'CANCELLED' | string;
  createdAt: string | Date;
  _count?: {
    proposals: number;
  };
}

interface ClientDashboardProps {
  data: {
    projects: ClientProject[];
    activeContracts: number;
  };
}

const tabs = [
  { key: 'all', label: 'Tous les projets' },
  { key: 'open', label: 'Ouverts' },
  { key: 'active', label: 'En cours' },
  { key: 'completed', label: 'Terminés' },
] as const;

function formatDate(value: string | Date) {
  return new Date(value).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

function formatBudget(value: number) {
  return value.toLocaleString('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  });
}

function getStatus(project: ClientProject) {
  if (project.status === 'OPEN') {
    return {
      label: 'Ouvert',
      className: 'bg-emerald-100 text-emerald-700',
    };
  }

  if (project.status === 'IN_PROGRESS') {
    return {
      label: 'En cours',
      className: 'bg-blue-100 text-blue-700',
    };
  }

  if (project.status === 'COMPLETED') {
    return {
      label: 'Terminé',
      className: 'bg-slate-100 text-slate-700',
    };
  }

  return {
    label: project.status.replace('_', ' '),
    className: 'bg-slate-100 text-slate-700',
  };
}

export function ClientDashboard({ data }: ClientDashboardProps) {
  const { projects } = data;
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]['key']>('all');

  const counts = useMemo(
    () => ({
      all: projects.length,
      open: projects.filter((project) => project.status === 'OPEN').length,
      active: projects.filter((project) => project.status === 'IN_PROGRESS').length,
      completed: projects.filter((project) => project.status === 'COMPLETED').length,
      proposals: projects.reduce((sum, project) => sum + (project._count?.proposals ?? 0), 0),
    }),
    [projects]
  );

  const filteredProjects = useMemo(() => {
    if (activeTab === 'open') {
      return projects.filter((project) => project.status === 'OPEN');
    }

    if (activeTab === 'active') {
      return projects.filter((project) => project.status === 'IN_PROGRESS');
    }

    if (activeTab === 'completed') {
      return projects.filter((project) => project.status === 'COMPLETED');
    }

    return projects;
  }, [activeTab, projects]);

  const stats = [
    { label: 'Projets ouverts', value: counts.open },
    { label: 'En cours', value: counts.active },
    { label: 'Terminés', value: counts.completed },
    { label: 'Total propositions', value: counts.proposals },
  ];

  return (
    <section className="text-slate-950">
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Tableau de bord Client</h1>
          <p className="mt-1 text-sm text-slate-600">Gérez vos projets et trouvez les meilleurs talents</p>
        </div>

        <Link
          href="/projects/new"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-slate-950 px-4 text-sm font-bold text-white transition hover:bg-slate-800"
        >
          <Plus className="h-4 w-4" />
          Nouveau projet
        </Link>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">{stat.label}</p>
            <p className="mt-3 text-2xl font-bold text-slate-950">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-7 flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const count = tab.key === 'all' ? counts.all : tab.key === 'open' ? counts.open : tab.key === 'active' ? counts.active : counts.completed;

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

      <div className="mt-7 space-y-4">
        {filteredProjects.length > 0 ? (
          filteredProjects.map((project) => {
            const status = getStatus(project);
            const proposals = project._count?.proposals ?? 0;

            return (
              <article key={project.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-lg font-bold text-slate-950">{project.title}</h2>
                      <span className={`rounded-md px-2 py-1 text-xs font-bold ${status.className}`}>
                        {status.label}
                      </span>
                    </div>
                    <p className="mt-3 line-clamp-2 text-sm text-slate-600">{project.description}</p>
                  </div>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-slate-600">
                  <span className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-bold text-slate-950">
                    {project.category || 'General'}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <Star className="h-4 w-4" />
                    {formatBudget(project.budget)}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <MessageSquare className="h-4 w-4" />
                    {proposals} proposition{proposals !== 1 ? 's' : ''}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    Publié le {formatDate(project.createdAt)}
                  </span>
                </div>

                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    href={`/projects/${project.id}`}
                    className="inline-flex h-10 items-center justify-center rounded-md border border-slate-200 bg-white px-4 text-sm font-bold text-slate-950 transition hover:bg-slate-50"
                  >
                    Voir les détails
                  </Link>
                  <Link
                    href={`/projects/${project.id}`}
                    className="inline-flex h-10 items-center justify-center rounded-md bg-slate-950 px-4 text-sm font-bold text-white transition hover:bg-slate-800"
                  >
                    Voir les propositions ({proposals})
                  </Link>
                </div>
              </article>
            );
          })
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center shadow-sm">
            <p className="text-sm font-bold text-slate-950">Aucun projet trouvé</p>
            <p className="mt-2 text-sm text-slate-500">Créez un nouveau projet pour commencer à recevoir des propositions.</p>
            <Link
              href="/projects/new"
              className="mt-6 inline-flex h-10 items-center justify-center gap-2 rounded-md bg-slate-950 px-4 text-sm font-bold text-white transition hover:bg-slate-800"
            >
              <Plus className="h-4 w-4" />
              Nouveau projet
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
