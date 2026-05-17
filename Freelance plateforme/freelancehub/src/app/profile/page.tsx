"use client";

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import type { KeyboardEvent, ReactNode } from 'react';
import {
  Briefcase,
  Check,
  Clock,
  Euro,
  MessageSquare,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import ProfileCard from '@/app/components/profile/ProfileCard';

interface ProfileProposal {
  id: string;
  proposedRate: number;
  createdAt: string;
  project: {
    id: string;
    title: string;
    status: string;
  };
}

interface ProfileUser {
  id: string;
  name: string | null;
  email: string | null;
  role: string;
  avatar: string | null;
  bio: string | null;
  location: string | null;
  website: string | null;
  phone: string | null;
  company: string | null;
  title: string | null;
  skills: string[];
  hourlyRate: number | null;
  proposals?: ProfileProposal[];
  _count?: {
    proposals: number;
    freelancerContracts: number;
  };
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

function parseSkillsText(value: string) {
  const seen = new Set<string>();

  return value
    .split(',')
    .map((skill) => skill.trim())
    .filter((skill) => {
      const key = skill.toLowerCase();
      if (!skill || seen.has(key)) return false;

      seen.add(key);
      return true;
    });
}

export default function ProfilePage() {
  const { status } = useSession();
  const [user, setUser] = useState<ProfileUser | null>(null);
  const [isSkillsModalOpen, setIsSkillsModalOpen] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const [modalSkills, setModalSkills] = useState<string[]>([]);
  const [isSavingSkills, setIsSavingSkills] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  useEffect(() => {
    if (status === 'unauthenticated') {
      window.location.href = '/auth/signin';
    }
  }, [status]);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await fetch('/api/users/profile', { credentials: 'same-origin' });
        if (response.ok) {
          const data: ProfileUser = await response.json();
          setUser(data);
        }
      } catch (error) {
        console.error('Failed to fetch user:', error);
      }
    };

    if (status === 'authenticated') {
      fetchUser();
    }
  }, [status]);

  const openSkillsModal = () => {
    if (!user) return;

    setModalSkills(user.skills);
    setSkillInput('');
    setSaveMessage(null);
    setIsSkillsModalOpen(true);
  };

  const closeSkillsModal = () => {
    if (isSavingSkills) return;

    setIsSkillsModalOpen(false);
    setSkillInput('');
    setModalSkills(user?.skills ?? []);
  };

  const addModalSkills = () => {
    const nextSkills = parseSkillsText(skillInput);
    if (nextSkills.length === 0) return;

    setModalSkills((previous) => {
      const existing = new Set(previous.map((skill) => skill.toLowerCase()));
      const additions = nextSkills.filter((skill) => !existing.has(skill.toLowerCase()));

      return [...previous, ...additions];
    });
    setSkillInput('');
  };

  const removeModalSkill = (skillToRemove: string) => {
    setModalSkills((previous) => previous.filter((skill) => skill !== skillToRemove));
  };

  const handleSkillInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      addModalSkills();
    }
  };

  const handleSkillsSave = async () => {
    setIsSavingSkills(true);
    setSaveMessage(null);

    try {
      const response = await fetch('/api/users/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ skills: modalSkills }),
      });

      if (response.ok) {
        const updated: ProfileUser = await response.json();
        setUser(updated);
        setIsSkillsModalOpen(false);
        setSkillInput('');
        setModalSkills(updated.skills);
        setSaveMessage('Skills saved successfully.');
        setTimeout(() => setSaveMessage(null), 3000);
      } else {
        const err = await response.json().catch(() => ({ message: 'Unknown error' }));
        setSaveMessage(`Failed to save skills: ${err?.message ?? response.statusText}`);
      }
    } catch (error) {
      console.error('Failed to update skills:', error);
      setSaveMessage('Failed to save skills due to network error.');
    } finally {
      setIsSavingSkills(false);
    }
  };

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-slate-600">Loading profile...</p>
      </div>
    );
  }

  const proposals = user.proposals || [];
  const completedProjects = user._count?.freelancerContracts ?? 0;
  const totalRevenue = completedProjects * (user.hourlyRate || 0) * 8;

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[380px_minmax(0,1fr)]">
          <aside>
            <ProfileCard user={user} onUpdated={(updated) => {
              setUser((current) => (current ? { ...current, ...updated, skills: updated.skills ?? current.skills } : current));
            }} />
          </aside>

          <div className="space-y-6">
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-950">Proposals</h2>
              <div className="mt-5 space-y-3">
                {proposals.length > 0 ? (
                  proposals.map((proposal) => (
                    <Link
                      key={proposal.id}
                      href={`/projects/${proposal.project.id}`}
                      className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white p-4 text-sm transition hover:bg-slate-50"
                    >
                      <div>
                        <p className="font-bold text-slate-950">{proposal.project.title}</p>
                        <p className="mt-1 text-xs text-slate-500">Submitted on {formatDate(proposal.createdAt)}</p>
                      </div>
                      <span className="font-bold text-blue-600">{proposal.proposedRate}EUR</span>
                    </Link>
                  ))
                ) : (
                  <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-6 text-sm text-slate-600">
                    No proposals yet.
                  </div>
                )}
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-950">Statistiques</h2>
              <div className="mt-6 space-y-4">
                <StatRow icon={<Star className="h-4 w-4 text-amber-500" />} label="Note moyenne" value="4.9/5" />
                <StatRow icon={<Briefcase className="h-4 w-4 text-slate-500" />} label="Projets terminés" value={String(completedProjects)} />
                <StatRow icon={<Euro className="h-4 w-4 text-slate-500" />} label="Revenus totaux" value={`${totalRevenue.toLocaleString('fr-FR')}EUR`} valueClassName="text-emerald-600" />
                <StatRow icon={<MessageSquare className="h-4 w-4 text-slate-500" />} label="Taux de réponse" value="98%" />
                <StatRow icon={<Clock className="h-4 w-4 text-slate-500" />} label="Livraisons à temps" value="100%" />
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-slate-950">My Skills</h2>
                <button
                  type="button"
                  onClick={openSkillsModal}
                  className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-blue-600 px-3 text-sm font-bold text-white transition hover:bg-blue-700"
                >
                  <Plus className="h-4 w-4" />
                  Manage Skills
                </button>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                {user.skills.length > 0 ? (
                  user.skills.map((skill) => (
                    <span key={skill} className="rounded-md bg-slate-100 px-3 py-1 text-xs font-bold text-slate-950">
                      {skill}
                    </span>
                  ))
                ) : (
                  <p className="text-sm text-slate-600">No skills added yet.</p>
                )}
              </div>
              {saveMessage ? <p className="mt-3 text-sm text-slate-700">{saveMessage}</p> : null}
            </section>
          </div>
        </div>
      </div>

      {isSkillsModalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 px-4 py-6">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="skills-modal-title"
            className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="skills-modal-title" className="text-lg font-bold text-slate-950">
                  Manage Skills
                </h2>
                <p className="mt-1 text-sm text-slate-600">Add one skill, or separate multiple skills with commas.</p>
              </div>
              <button
                type="button"
                onClick={closeSkillsModal}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 text-slate-700 transition hover:bg-slate-50"
                aria-label="Close skills modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 flex gap-2">
              <input
                value={skillInput}
                onChange={(event) => setSkillInput(event.target.value)}
                onKeyDown={handleSkillInputKeyDown}
                className="h-10 min-w-0 flex-1 rounded-md border-0 bg-slate-100 px-3 text-sm text-slate-950 outline-none focus:bg-white focus:ring-2 focus:ring-blue-100"
                placeholder="React, TypeScript, Node.js"
                autoFocus
              />
              <button
                type="button"
                onClick={addModalSkills}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-slate-950 px-4 text-sm font-bold text-white transition hover:bg-slate-800"
              >
                <Plus className="h-4 w-4" />
                Add
              </button>
            </div>

            <div className="mt-5 min-h-24 rounded-lg border border-slate-200 bg-slate-50 p-3">
              {modalSkills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {modalSkills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-2 rounded-md bg-white px-3 py-2 text-xs font-bold text-slate-950 shadow-sm"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => removeModalSkill(skill)}
                        className="text-slate-500 transition hover:text-red-600"
                        aria-label={`Remove ${skill}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              ) : (
                <p className="p-2 text-sm text-slate-600">No skills added yet.</p>
              )}
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={closeSkillsModal}
                className="inline-flex h-10 items-center justify-center rounded-md border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSkillsSave}
                disabled={isSavingSkills}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-blue-600 px-4 text-sm font-bold text-white transition hover:bg-blue-700 disabled:opacity-60"
              >
                <Check className="h-4 w-4" />
                {isSavingSkills ? 'Saving...' : 'Save Skills'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}

function StatRow({
  icon,
  label,
  value,
  valueClassName = 'text-slate-950',
}: {
  icon: ReactNode;
  label: string;
  value: string;
  valueClassName?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 text-sm">
      <span className="inline-flex items-center gap-2 text-slate-600">
        {icon}
        {label}
      </span>
      <span className={`font-bold ${valueClassName}`}>{value}</span>
    </div>
  );
}
