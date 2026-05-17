'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, Star, MapPin, Briefcase, MessageSquare, Euro } from 'lucide-react';
import { CategoryDropdown, mergeCategories, normalizeSearch } from '@/components/CategoryDropdown';

interface Freelancer {
  id: string;
  name: string;
  title: string;
  description: string;
  rating: number;
  reviews: number;
  projects: number;
  hourlyRate: number;
  location: string;
  skills: string[];
  category: string;
  available: boolean;
}

export default function FreelancersPage() {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [freelancers, setFreelancers] = useState<Freelancer[]>([]);

  useEffect(() => {
    async function loadFreelancers() {
      try {
        const response = await fetch('/api/freelancers');
        if (!response.ok) {
          throw new Error('Failed to fetch freelancers');
        }

        const data: Freelancer[] = await response.json();
        setFreelancers(data);
      } catch (error) {
        console.error(error);
      }
    }

    loadFreelancers();
  }, []);

  const filtered = useMemo(() => {
    const query = normalizeSearch(search.trim());
    const selected = normalizeSearch(selectedCategory);

    return freelancers.filter((freelancer) => {
      const searchableText = normalizeSearch(
        [
          freelancer.name,
          freelancer.title,
          freelancer.description,
          freelancer.category,
          ...freelancer.skills,
        ].join(' ')
      );
      const matchesSearch =
        !query ||
        searchableText.includes(query);

      const matchesCategory = !selected || searchableText.includes(selected);

      return matchesSearch && matchesCategory;
    });
  }, [search, selectedCategory, freelancers]);

  const categories = useMemo(
    () => mergeCategories(freelancers.map((freelancer) => freelancer.category)),
    [freelancers]
  );

  return (
    <main className="min-h-screen bg-slate-50 pb-12 text-slate-950">
      <section className="border-b border-slate-200 bg-slate-50 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-slate-950">Trouver des freelances</h1>
            <p className="mt-4 text-xl text-slate-600">
              Découvrez {freelancers.length} freelance{freelancers.length !== 1 ? 's' : ''} talentueux prêts à collaborer
            </p>
          </div>

          <div className="mt-10 rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
            <div className="grid gap-5 lg:grid-cols-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Rechercher par nom, compétence..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="h-12 w-full rounded-xl border-0 bg-slate-100 pl-13 pr-4 text-base text-slate-950 outline-none transition placeholder:text-slate-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <CategoryDropdown
                categories={categories}
                value={selectedCategory}
                onChange={setSelectedCategory}
              />
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <p className="mb-6 text-lg text-slate-600">
          {filtered.length} freelance{filtered.length !== 1 ? 's' : ''} trouvé{filtered.length !== 1 ? 's' : ''}
        </p>

        {filtered.length > 0 ? (
          <div className="grid gap-8 lg:grid-cols-2">
            {filtered.map((freelancer) => {
              const availability = freelancer.available
                ? { label: 'Disponible', className: 'bg-emerald-100 text-emerald-700' }
                : { label: 'Occupé', className: 'bg-amber-100 text-amber-700' };
              const initials = freelancer.name
                .split(' ')
                .map((part) => part[0])
                .join('')
                .slice(0, 2)
                .toUpperCase();
              const rateMin = Math.max(0, freelancer.hourlyRate);
              const rateMax = freelancer.hourlyRate ? freelancer.hourlyRate + 20 : 0;

              return (
              <article
                key={freelancer.id}
                  className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                  <div className="flex items-start justify-between gap-5">
                    <div className="flex min-w-0 items-start gap-5">
                      <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-slate-100 text-2xl font-medium text-slate-950">
                        {initials}
                    </div>
                    <div className="min-w-0">
                        <h2 className="text-2xl font-bold tracking-tight text-slate-950">{freelancer.name}</h2>
                        <p className="mt-2 text-lg font-semibold text-slate-500">{freelancer.title}</p>
                    </div>
                  </div>
                    <span className={`shrink-0 rounded-lg px-3 py-1 text-sm font-semibold ${availability.className}`}>
                      {availability.label}
                  </span>
                </div>

                  <p className="mt-10 line-clamp-3 text-lg leading-8 text-slate-700">{freelancer.description}</p>

                  <div className="mt-6 flex flex-wrap gap-3">
                    {freelancer.skills.slice(0, 6).map((skill) => (
                      <span
                        key={skill}
                        className="rounded-lg bg-slate-100 px-3 py-1 text-sm font-bold text-slate-950"
                      >
                        {skill}
                      </span>
                    ))}
                    {freelancer.skills.length > 6 && (
                      <span className="rounded-lg bg-slate-100 px-3 py-1 text-sm font-bold text-slate-950">
                        +{freelancer.skills.length - 6}
                      </span>
                    )}
                  </div>

                  <div className="mt-6 border-t border-slate-200 pt-6">
                    <div className="grid gap-4 text-lg text-slate-700 sm:grid-cols-2">
                      <div className="inline-flex items-center gap-3">
                        <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                        <span>
                          <span className="font-bold text-slate-950">{freelancer.rating}</span> ({freelancer.reviews} avis)
                        </span>
                      </div>
                      <div className="inline-flex items-center gap-3">
                        <Euro className="h-5 w-5 text-slate-500" />
                        <span className="font-bold text-blue-600">
                          {rateMax ? `${rateMin}-${rateMax}EUR/h` : 'Sur devis'}
                        </span>
                    </div>
                      <div className="inline-flex items-center gap-3">
                        <Briefcase className="h-5 w-5 text-slate-500" />
                        <span>{freelancer.projects} projets réalisés</span>
                    </div>
                      <div className="inline-flex items-center gap-3">
                        <MapPin className="h-5 w-5 text-slate-500" />
                        <span>{freelancer.location}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center gap-3">
                    <Link
                      href={`/freelancers/${freelancer.id}`}
                      className="inline-flex h-12 flex-1 items-center justify-center rounded-xl bg-slate-950 px-5 text-base font-bold text-white transition hover:bg-slate-800"
                    >
                      View Profile
                    </Link>
                    <button
                      type="button"
                      aria-label={`Contacter ${freelancer.name}`}
                      className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                    >
                      <MessageSquare className="h-5 w-5" />
                    </button>
                  </div>
              </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-sm">
            <Briefcase className="mx-auto h-12 w-12 text-slate-400" />
            <h3 className="mt-6 text-2xl font-semibold text-slate-900">Aucun freelance trouvé</h3>
            <p className="mt-3 text-sm text-slate-600">Essayez d&apos;ajuster votre recherche ou sélectionnez une autre catégorie.</p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedCategory('');
              }}
              className="mt-8 rounded-2xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Réinitialiser les filtres
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
