'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { ArrowLeft, Briefcase, DollarSign, Calendar, AlertCircle } from 'lucide-react';

export default function ProposalsPage() {
  const { data: session, status } = useSession();
  const [proposals, setProposals] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      window.location.href = '/auth/signin';
    }
  }, [status]);

  useEffect(() => {
    const fetchProposals = async () => {
      try {
        const response = await fetch('/api/proposals');
        if (response.ok) {
          const data = await response.json();
          setProposals(data);
        }
      } catch (error) {
        console.error('Failed to fetch proposals:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (status === 'authenticated') {
      fetchProposals();
    }
  }, [status]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">Loading proposals...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Link
          href="/dashboard"
          className="inline-flex items-center text-blue-600 hover:text-blue-500 mb-8"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Dashboard
        </Link>

        <h1 className="text-3xl font-bold text-gray-900 mb-8">My Proposals</h1>

        {proposals.length > 0 ? (
          <div className="space-y-4">
            {proposals.map((proposal) => (
              <div key={proposal.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {proposal.project.title}
                    </h3>
                    <p className="text-gray-600 mb-4 line-clamp-2">{proposal.project.description}</p>
                    <div className="flex flex-col md:flex-row md:items-center md:gap-4 text-sm text-gray-500 mb-4">
                      <span className="flex items-center">
                        <DollarSign className="w-4 h-4 mr-1" />
                        Proposed: ${proposal.proposedRate}
                      </span>
                      <span className="flex items-center">
                        <Calendar className="w-4 h-4 mr-1" />
                        Submitted: {new Date(proposal.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{proposal.coverLetter}</p>
                  </div>
                  <div className="mt-4 md:mt-0 md:ml-6">
                    <span className={`inline-flex px-4 py-2 rounded-full text-sm font-medium ${
                      proposal.status === 'ACCEPTED'
                        ? 'bg-green-100 text-green-800'
                        : proposal.status === 'REJECTED'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {proposal.status || 'Pending'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <Briefcase className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No proposals yet</h3>
            <p className="text-gray-600 mb-4">Start applying to projects to see your proposals here.</p>
            <Link
              href="/projects"
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Briefcase className="w-4 h-4 mr-2" />
              Browse Projects
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
