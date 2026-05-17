'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { Briefcase, LogOut, Menu, X } from 'lucide-react';

export function Header() {
  const { data: session, status } = useSession();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navigation = [
    { name: 'Find Project', href: '/projects' },
    { name: 'Find Freelancer', href: '/freelancers' },
  ];

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <Briefcase className="h-9 w-9 text-blue-600" strokeWidth={2.4} />
            <span className="text-2xl font-bold tracking-tight text-slate-950">FreelanceHub</span>
          </Link>

          <nav className="hidden items-center gap-10 md:flex">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="text-sm font-bold text-slate-950 transition hover:text-blue-600"
              >
                {item.name}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-4 md:flex">
            {status === 'loading' ? (
              <div className="h-11 w-28 animate-pulse rounded-lg bg-slate-100" />
            ) : session ? (
              <>
                <Link
                  href="/dashboard"
                  className="flex items-center gap-3 rounded-full px-2 py-1 text-left transition hover:bg-slate-50"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-slate-700">
                    {session.user?.name?.charAt(0).toUpperCase() || 'F'}
                  </span>
                  <span className="max-w-32 truncate text-sm font-bold text-slate-950">{session.user?.name}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: '/' })}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition hover:bg-slate-50"
                  aria-label="Sign out"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <Link
                href="/auth/signin"
                className="inline-flex h-11 items-center justify-center rounded-lg bg-blue-600 px-6 text-base font-bold text-white transition hover:bg-blue-700"
              >
                Sign In
              </Link>
            )}
          </div>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 md:hidden"
            onClick={() => setIsMenuOpen((open) => !open)}
            aria-label="Menu"
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {isMenuOpen && (
          <div className="border-t border-slate-200 py-4 md:hidden">
            <nav className="flex flex-col gap-3">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="rounded-lg px-2 py-2 text-sm font-bold text-slate-950"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ))}

              {session ? (
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: '/' })}
                  className="rounded-lg px-2 py-2 text-left text-sm font-bold text-slate-950"
                >
                  Sign out
                </button>
              ) : (
                <Link
                  href="/auth/signin"
                  className="mt-2 inline-flex h-11 items-center justify-center rounded-lg bg-blue-600 px-5 text-sm font-bold text-white transition hover:bg-blue-700"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Sign In
                </Link>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
