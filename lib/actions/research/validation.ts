/**
 * Input Validation Utilities for Research Discovery
 * Validates search queries, notebook names, and other user inputs
 */

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Validates a search query
 * - Must not be empty
 * - Must be at least 2 characters
 * - Must not exceed 500 characters
 */
export function validateSearchQuery(query: string): ValidationResult {
  if (!query) {
    return { valid: false, error: 'Query cannot be empty' };
  }

  if (query.length < 2) {
    return { valid: false, error: 'Query must be at least 2 characters' };
  }

  if (query.length > 500) {
    return { valid: false, error: 'Query cannot exceed 500 characters' };
  }

  return { valid: true };
}

/**
 * Validates a notebook name
 * - Must not be empty or whitespace-only
 * - Must not exceed 100 characters
 */
export function validateNotebookName(name: string): ValidationResult {
  if (!name || name.trim().length === 0) {
    return { valid: false, error: 'Notebook name cannot be empty' };
  }

  if (name.length > 100) {
    return { valid: false, error: 'Notebook name cannot exceed 100 characters' };
  }

  return { valid: true };
}

/**
 * Validates a discovery result ID
 * - Must not be empty
 * - Must be a valid string format
 */
export function validateDiscoveryResultId(id: string): ValidationResult {
  if (!id || typeof id !== 'string' || id.trim().length === 0) {
    return { valid: false, error: 'Discovery result ID cannot be empty' };
  }

  return { valid: true };
}

/**
 * Validates notebook ID
 * - Must not be empty
 * - Must be a valid string format
 */
export function validateNotebookId(id: string): ValidationResult {
  if (!id || typeof id !== 'string' || id.trim().length === 0) {
    return { valid: false, error: 'Notebook ID cannot be empty' };
  }

  return { valid: true };
}
