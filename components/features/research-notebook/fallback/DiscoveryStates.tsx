'use client';

import React from 'react';
import { Search, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/atomic/button';

/**
 * EmptyState Component
 * Shows when no search has been performed yet or no notebook is selected
 */
export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-6">
        <Search className="w-8 h-8 text-gray-400" />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">
        Start your search
      </h3>
      <p className="text-gray-600 text-center max-w-md">
        Enter a query to search across PubMed, ClinicalTrials.gov, and Cochrane Library
      </p>
    </div>
  );
}

/**
 * LoadingState Component
 * Shows while search is in progress
 */
export function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-6" />
      <h3 className="text-lg font-semibold text-gray-900 mb-2">
        Searching...
      </h3>
      <p className="text-gray-600 text-center max-w-md">
        Searching across multiple medical databases. This may take a moment.
      </p>
    </div>
  );
}

/**
 * ErrorState Component
 * Shows when a search fails with the ability to retry
 */
export function ErrorState({
  error,
  onRetry,
}: {
  error: string;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 border border-red-200 rounded-lg bg-red-50">
      <AlertCircle className="w-12 h-12 text-red-600 mb-6" />
      <h3 className="text-lg font-semibold text-red-900 mb-2">Search failed</h3>
      <p className="text-red-700 mb-6 text-center max-w-md">{error}</p>
      <Button onClick={onRetry} variant="outline" size="sm">
        Try again
      </Button>
    </div>
  );
}

/**
 * NoResultsState Component
 * Shows when search succeeds but returns no results
 */
export function NoResultsState({ query }: { query: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-6">
        <Search className="w-8 h-8 text-gray-400" />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">
        No results found
      </h3>
      <p className="text-gray-600 text-center max-w-md">
        No studies found matching "{query}". Try a different search term or use
        broader keywords.
      </p>
    </div>
  );
}

/**
 * PartialResultsWarning Component
 * Shows when some sources fail but others succeed
 */
export function PartialResultsWarning({
  failedSources,
}: {
  failedSources: string[];
}) {
  const sourceNames = failedSources.map((source) => {
    switch (source) {
      case 'pubmed':
        return 'PubMed';
      case 'clinical-trials':
        return 'ClinicalTrials.gov';
      case 'cochrane':
        return 'Cochrane Library';
      default:
        return source;
    }
  });

  return (
    <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start gap-3">
      <AlertCircle className="w-5 h-5 text-yellow-700 flex-shrink-0 mt-0.5" />
      <div>
        <p className="text-sm font-medium text-yellow-900">
          Partial search results
        </p>
        <p className="text-sm text-yellow-800 mt-1">
          Search completed with partial results. {sourceNames.join(', ')}{' '}
          {sourceNames.length === 1 ? 'is' : 'are'} temporarily unavailable.
          Results shown for available sources.
        </p>
      </div>
    </div>
  );
}
