/**
 * Error Handling Utilities for Research Discovery
 * Custom error class and error handling functions
 */

/**
 * Custom error class for discovery-related errors
 * Tracks the source of the error and the original error for debugging
 */
export class DiscoveryError extends Error {
  constructor(
    message: string,
    public source?: 'pubmed' | 'clinical-trials' | 'cochrane' | 'ollama',
    public originalError?: Error
  ) {
    super(message);
    this.name = 'DiscoveryError';
    Object.setPrototypeOf(this, DiscoveryError.prototype);
  }
}

/**
 * Handles API errors and returns a standardized DiscoveryError
 * Logs error for debugging and provides user-friendly message
 */
export function handleApiError(
  error: unknown,
  source: string,
  context: string
): DiscoveryError {
  const message = error instanceof Error ? error.message : String(error);
  const discoveryError = new DiscoveryError(
    `${source} ${context} failed: ${message}`,
    source as any,
    error instanceof Error ? error : undefined
  );

  // Log for debugging
  console.error(discoveryError);

  return discoveryError;
}

/**
 * Creates a user-friendly error message from a technical error
 * Hides implementation details from users
 */
export function getUserFriendlyErrorMessage(error: Error, source?: string): string {
  if (error instanceof DiscoveryError) {
    switch (error.source) {
      case 'pubmed':
        return 'PubMed search temporarily unavailable. Please try again.';
      case 'clinical-trials':
        return 'ClinicalTrials.gov search temporarily unavailable. Please try again.';
      case 'cochrane':
        return 'Cochrane Library search temporarily unavailable. Please try again.';
      case 'ollama':
        return 'Search parsing service temporarily unavailable. Retrying with simplified search.';
      default:
        return 'Search failed. Please try again.';
    }
  }

  // Generic error messages
  if (error.message.includes('timeout') || error.message.includes('timed out')) {
    return 'Request timed out. Please try again.';
  }

  if (error.message.includes('network') || error.message.includes('fetch')) {
    return 'Network error. Please check your connection and try again.';
  }

  return 'An unexpected error occurred. Please try again.';
}

/**
 * Determines if an error is retryable
 */
export function isRetryableError(error: Error): boolean {
  const retryablePatterns = [
    'timeout',
    'ECONNREFUSED',
    'ENOTFOUND',
    'network',
    'temporarily unavailable',
    '503',
    '429', // Rate limit
    '500',
    '502',
    '503',
    '504'
  ];

  const errorString = error.message.toLowerCase();
  return retryablePatterns.some(pattern => errorString.includes(pattern.toLowerCase()));
}

/**
 * Wraps an async function with error handling and logging
 */
export async function withErrorHandling<T>(
  operation: () => Promise<T>,
  operationName: string
): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    console.error(`Error in ${operationName}:`, error);
    throw error;
  }
}
