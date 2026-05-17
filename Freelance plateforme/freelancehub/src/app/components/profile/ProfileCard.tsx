'use client';

import { useState } from 'react';
import type { ChangeEvent, FormEvent, ReactNode } from 'react';
import { Check, Edit3, Euro, Globe, Mail, MapPin, Phone, X } from 'lucide-react';

type User = {
  id: string;
  name?: string | null;
  title?: string | null;
  avatar?: string | null;
  bio?: string | null;
  location?: string | null;
  email?: string | null;
  phone?: string | null;
  website?: string | null;
  hourlyRate?: number | null;
  skills?: string[];
};

type ProfileForm = {
  name: string;
  title: string;
  avatar: string;
  location: string;
  email: string;
  phone: string;
  website: string;
  hourlyRate: string;
  bio: string;
};

function toProfileForm(user: User): ProfileForm {
  return {
    name: user.name ?? '',
    title: user.title ?? '',
    avatar: user.avatar ?? '',
    location: user.location ?? '',
    email: user.email ?? '',
    phone: user.phone ?? '',
    website: user.website ?? '',
    hourlyRate: user.hourlyRate != null ? String(user.hourlyRate) : '',
    bio: user.bio ?? '',
  };
}

function initials(name?: string | null) {
  return (name || 'f')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export default function ProfileCard({
  user,
  onUpdated,
}: {
  user: User;
  onUpdated?: (updatedUser: User) => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [form, setForm] = useState<ProfileForm>(() => toProfileForm(user));

  const inputClass =
    'h-10 w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100';
  const fieldClass = isEditing
    ? inputClass
    : 'h-10 w-full cursor-text rounded-xl border border-transparent bg-slate-100 px-4 py-2 text-sm text-slate-950 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100';
  const textAreaClass = isEditing
    ? 'mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm leading-6 text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
    : 'mt-2 w-full cursor-text rounded-xl border border-transparent bg-slate-100 px-4 py-3 text-sm leading-6 text-slate-950 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100';
  const visibleAvatar = isEditing ? form.avatar : user.avatar;

  const startEditing = () => {
    if (!isEditing) {
      setForm(toProfileForm(user));
      setMessage(null);
      setIsEditing(true);
    }
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleCancel = () => {
    setForm(toProfileForm(user));
    setIsEditing(false);
    setMessage(null);
  };

  const handleSave = async (event?: FormEvent) => {
    event?.preventDefault();
    setIsSaving(true);
    setMessage(null);

    try {
      const response = await fetch('/api/users/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          name: form.name,
          title: form.title,
          avatar: form.avatar,
          bio: form.bio,
          location: form.location,
          email: form.email,
          phone: form.phone,
          website: form.website,
          hourlyRate: form.hourlyRate === '' ? null : Number(form.hourlyRate),
        }),
      });

      if (response.ok) {
        const updated: User = await response.json();
        setForm(toProfileForm(updated));
        setIsEditing(false);
        setMessage('Enregistre');
        onUpdated?.(updated);
        setTimeout(() => setMessage(null), 2500);
      } else {
        const error = await response.json().catch(() => ({ message: response.statusText }));
        setMessage(`Erreur: ${error.message}`);
      }
    } catch (error) {
      console.error(error);
      setMessage('Erreur reseau');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200"
    >
      <div className="flex flex-col items-center transition-all duration-200">
        <div
          className="flex h-32 w-32 items-center justify-center rounded-full bg-slate-100 bg-cover bg-center text-3xl font-medium text-slate-950"
          style={visibleAvatar ? { backgroundImage: `url(${visibleAvatar})` } : undefined}
          aria-label="Profile picture"
        >
          {visibleAvatar ? null : initials(form.name || user.name)}
        </div>

        <div className="mt-5 w-full space-y-3">
          <input
            name="name"
            value={form.name}
            onFocus={startEditing}
            readOnly={!isEditing}
            onChange={handleChange}
            className={
              isEditing
                ? 'h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-center text-xl font-bold text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                : 'h-10 w-full cursor-text rounded-md border border-transparent bg-transparent px-3 text-center text-xl font-bold text-slate-950 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100'
            }
            placeholder="Votre nom"
          />
          {isEditing ? (
            <input
              name="avatar"
              type="url"
              value={form.avatar}
              onChange={handleChange}
              className={inputClass}
              placeholder="URL de la photo de profil"
            />
          ) : null}
        </div>
      </div>

      <div className="mt-5 space-y-3 transition-all duration-200">
        <input
          name="title"
          value={form.title}
          onFocus={startEditing}
          readOnly={!isEditing}
          onChange={handleChange}
          className={fieldClass}
          placeholder="Titre professionnel"
        />

        <div className="flex items-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-sm font-medium text-emerald-700">
            Disponible
          </span>
        </div>

        <ProfileRow icon={<MapPin className="h-4 w-4" />}>
          <input
            name="location"
            value={form.location}
            onFocus={startEditing}
            readOnly={!isEditing}
            onChange={handleChange}
            className={fieldClass}
            placeholder="Localisation"
          />
        </ProfileRow>

        <ProfileRow icon={<Mail className="h-4 w-4" />}>
          <input
            name="email"
            type="email"
            value={form.email}
            onFocus={startEditing}
            readOnly={!isEditing}
            onChange={handleChange}
            className={fieldClass}
            placeholder="Email"
          />
        </ProfileRow>

        <ProfileRow icon={<Phone className="h-4 w-4" />}>
          <input
            name="phone"
            type="tel"
            value={form.phone}
            onFocus={startEditing}
            readOnly={!isEditing}
            onChange={handleChange}
            className={fieldClass}
            placeholder="Telephone"
          />
        </ProfileRow>

        <ProfileRow icon={<Globe className="h-4 w-4" />}>
          <input
            name="website"
            type="url"
            value={form.website}
            onFocus={startEditing}
            readOnly={!isEditing}
            onChange={handleChange}
            className={fieldClass}
            placeholder="Site portfolio"
          />
        </ProfileRow>

        <ProfileRow icon={<Euro className="h-4 w-4" />}>
          <input
            name="hourlyRate"
            type="number"
            min="0"
            value={form.hourlyRate}
            onFocus={startEditing}
            readOnly={!isEditing}
            onChange={handleChange}
            className={fieldClass}
            placeholder="Tarif horaire"
          />
        </ProfileRow>
      </div>

      <div className="mt-5 transition-all duration-200">
        <h3 className="text-sm font-bold text-slate-700">A propos</h3>
        <textarea
          name="bio"
          value={form.bio}
          onFocus={startEditing}
          readOnly={!isEditing}
          onChange={handleChange}
          rows={4}
          className={textAreaClass}
          placeholder="A propos / About"
        />
      </div>

      <div className="mt-5 flex gap-2">
        {!isEditing ? (
          <button
            type="button"
            onClick={startEditing}
            className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-md bg-slate-950 px-4 text-sm font-bold text-white transition hover:bg-slate-800"
          >
            <Edit3 className="h-4 w-4" />
            Modifier le profil
          </button>
        ) : (
          <>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-md bg-emerald-600 px-4 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60"
            >
              <Check className="h-4 w-4" />
              {isSaving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50"
              aria-label="Annuler les modifications"
            >
              <X className="h-4 w-4" />
            </button>
          </>
        )}
      </div>

      {message ? <p className="mt-3 text-sm text-slate-700">{message}</p> : null}
    </form>
  );
}

function ProfileRow({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[28px_minmax(0,1fr)] items-center gap-3">
      <span className="flex justify-center text-slate-500">{icon}</span>
      {children}
    </div>
  );
}
