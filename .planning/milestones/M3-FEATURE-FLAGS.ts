/**
 * Milestone 3: Safety Signal Workspace MVP — Feature Flag Configuration
 * 
 * Manages gradual rollout of Safety workspace to production users.
 * Supports canary deployments, user segmentation, and emergency disable.
 * 
 * Usage:
 *   import { SafetyFeatureFlags } from './.planning/milestones/M3-FEATURE-FLAGS'
 *   
 *   if (SafetyFeatureFlags.isEnabled(userId)) {
 *     // Show Safety workspace
 *   } else {
 *     // Hide Safety workspace (fallback UI)
 *   }
 */

export interface FeatureFlagConfig {
  /** Feature flag name */
  name: string;
  
  /** Is feature globally enabled? */
  enabled: boolean;
  
  /** Percentage of users to show feature to (0-100) */
  rolloutPercentage: number;
  
  /** Specific user IDs to show feature to (early testers, canary) */
  canaryUserIds: string[];
  
  /** Start date for automatic rollout schedule */
  rolloutStartDate?: Date;
  
  /** Target date for 100% rollout */
  rolloutTargetDate?: Date;
  
  /** Environment: 'staging' | 'production' | 'all' */
  environment: 'staging' | 'production' | 'all';
  
  /** Emergency disable flag */
  emergencyDisable: boolean;
}

export interface RolloutSchedule {
  /** Timestamp */
  timestamp: Date;
  
  /** Rollout percentage (0-100) */
  percentage: number;
  
  /** Notes about this rollout step */
  notes?: string;
}

/**
 * Safety Feature Flag Configuration
 * Governs visibility and availability of the Safety Signal Workspace MVP
 */
export const SafetyFeatureFlags: FeatureFlagConfig = {
  name: 'safety_workspace',
  enabled: process.env.NEXT_PUBLIC_SAFETY_WORKSPACE_ENABLED === 'true',
  rolloutPercentage: parseInt(process.env.SAFETY_WORKSPACE_ROLLOUT_PERCENTAGE || '0', 10),
  canaryUserIds: parseCanaryUsers(process.env.SAFETY_WORKSPACE_CANARY_USERS || ''),
  rolloutStartDate: new Date('2026-05-08T18:05:00Z'),
  rolloutTargetDate: new Date('2026-05-08T18:35:00Z'),
  environment: (process.env.NODE_ENV === 'production' ? 'production' : 'staging') as 'production' | 'staging',
  emergencyDisable: process.env.SAFETY_WORKSPACE_EMERGENCY_DISABLE === 'true',
};

/**
 * Default rollout schedule for phased deployment
 * Can be overridden by database configuration
 */
export const SAFETY_ROLLOUT_SCHEDULE: RolloutSchedule[] = [
  {
    timestamp: new Date('2026-05-08T18:05:00Z'),
    percentage: 10,
    notes: 'Initial canary (10%)',
  },
  {
    timestamp: new Date('2026-05-08T18:15:00Z'),
    percentage: 25,
    notes: 'Expand to 25%',
  },
  {
    timestamp: new Date('2026-05-08T18:25:00Z'),
    percentage: 50,
    notes: 'Halfway rollout (50%)',
  },
  {
    timestamp: new Date('2026-05-08T18:35:00Z'),
    percentage: 100,
    notes: 'Full rollout (100%)',
  },
];

/**
 * Determine if Safety workspace should be shown to a specific user
 * 
 * @param userId - User ID to check
 * @param userRoles - User roles (for role-based feature targeting)
 * @returns true if Safety workspace should be visible
 */
export function isSafetyWorkspaceEnabled(
  userId: string,
  userRoles?: string[]
): boolean {
  // Emergency disable overrides everything
  if (SafetyFeatureFlags.emergencyDisable) {
    console.warn('[SafetyFeatureFlags] Emergency disable active, returning false');
    return false;
  }

  // Feature must be globally enabled
  if (!SafetyFeatureFlags.enabled) {
    return false;
  }

  // Check if user is in canary list (always show)
  if (SafetyFeatureFlags.canaryUserIds.includes(userId)) {
    return true;
  }

  // Role-based targeting: PV roles always see Safety
  if (userRoles?.includes('safety_reviewer') || userRoles?.includes('safety_admin')) {
    return true;
  }

  // Percentage-based rollout: deterministic hash
  const userPercentage = hashUserToPercentage(userId);
  return userPercentage <= SafetyFeatureFlags.rolloutPercentage;
}

/**
 * Hash user ID to a consistent percentage (0-100)
 * Ensures same user always gets same percentage
 * 
 * @param userId - User ID to hash
 * @returns Percentage (0-100)
 */
export function hashUserToPercentage(userId: string): number {
  // Simple deterministic hash based on user ID
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    const char = userId.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  const absHash = Math.abs(hash);
  return (absHash % 100) + 1; // 1-100
}

/**
 * Get current rollout percentage based on time
 * 
 * @returns Current percentage (0-100) from schedule
 */
export function getCurrentRolloutPercentage(): number {
  const now = new Date();
  
  // Find the latest scheduled step that has passed
  const completedSteps = SAFETY_ROLLOUT_SCHEDULE.filter(
    step => step.timestamp <= now
  );
  
  if (completedSteps.length === 0) {
    return 0; // No steps completed yet
  }
  
  const latestStep = completedSteps[completedSteps.length - 1];
  return latestStep.percentage;
}

/**
 * Get next scheduled rollout step
 * 
 * @returns Next RolloutSchedule step or null if 100% is reached
 */
export function getNextRolloutStep(): RolloutSchedule | null {
  const now = new Date();
  const nextSteps = SAFETY_ROLLOUT_SCHEDULE.filter(
    step => step.timestamp > now
  );
  return nextSteps.length > 0 ? nextSteps[0] : null;
}

/**
 * Check if rollout is complete (100%)
 * 
 * @returns true if rollout is 100% (or schedule is finished)
 */
export function isRolloutComplete(): boolean {
  const currentPercentage = getCurrentRolloutPercentage();
  return currentPercentage >= 100;
}

/**
 * Get estimated time until next rollout step
 * 
 * @returns ISO string of next step, or null if complete
 */
export function getTimeUntilNextRollout(): string | null {
  const nextStep = getNextRolloutStep();
  if (!nextStep) {
    return null;
  }
  
  const now = new Date();
  const delayMs = nextStep.timestamp.getTime() - now.getTime();
  const minutes = Math.ceil(delayMs / 60000);
  
  return `${minutes} minutes (${nextStep.timestamp.toISOString()})`;
}

/**
 * Get feature flag status for monitoring/debugging
 * 
 * @returns Feature flag status object
 */
export function getSafetyFeatureFlagStatus() {
  return {
    flag: 'safety_workspace',
    enabled: SafetyFeatureFlags.enabled,
    emergencyDisable: SafetyFeatureFlags.emergencyDisable,
    currentRolloutPercentage: getCurrentRolloutPercentage(),
    canaryUserCount: SafetyFeatureFlags.canaryUserIds.length,
    nextRolloutStep: getNextRolloutStep(),
    isComplete: isRolloutComplete(),
    environment: SafetyFeatureFlags.environment,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Parse comma-separated canary user IDs from environment variable
 * 
 * @param envValue - Environment variable value
 * @returns Array of user IDs
 */
function parseCanaryUsers(envValue: string): string[] {
  if (!envValue.trim()) {
    return [];
  }
  return envValue
    .split(',')
    .map(id => id.trim())
    .filter(id => id.length > 0);
}

/**
 * Server-side function to check feature flag
 * Reads from database if available, falls back to env config
 * 
 * Usage in API route:
 *   import { checkSafetyFeatureFlagServer } from './M3-FEATURE-FLAGS'
 *   
 *   export async function GET(req: Request) {
 *     const userId = req.headers.get('x-user-id')!
 *     const isEnabled = await checkSafetyFeatureFlagServer(userId)
 *     
 *     if (!isEnabled) {
 *       return new Response('Not Found', { status: 404 })
 *     }
 *     // ... normal route handling
 *   }
 */
export async function checkSafetyFeatureFlagServer(
  userId: string,
  userRoles?: string[]
): Promise<boolean> {
  try {
    // Try to get feature flag from database (more flexible than env)
    const dbEnabled = await checkFeatureFlagInDatabase('safety_workspace', userId);
    if (dbEnabled !== null) {
      return dbEnabled;
    }
  } catch (err) {
    console.error('[SafetyFeatureFlags] Database check failed, falling back to env:', err);
  }

  // Fallback to env-based config
  return isSafetyWorkspaceEnabled(userId, userRoles);
}

/**
 * Check feature flag in database (stub for integration)
 * 
 * @param flagName - Feature flag name
 * @param userId - User ID to check
 * @returns true/false if found in DB, null if not in DB
 */
async function checkFeatureFlagInDatabase(
  flagName: string,
  userId: string
): Promise<boolean | null> {
  // This would connect to the database and query feature_flags table
  // Stub implementation — replace with actual database call
  // 
  // SELECT enabled, rollout_percentage FROM feature_flags
  // WHERE name = $1 AND (user_id IS NULL OR user_id = $2)
  
  return null; // Not implemented yet
}

/**
 * Export environment variables for Next.js public config
 */
export const PUBLIC_ENV = {
  NEXT_PUBLIC_SAFETY_WORKSPACE_ENABLED: SafetyFeatureFlags.enabled,
  NEXT_PUBLIC_SAFETY_WORKSPACE_ROLLOUT_PERCENTAGE: SafetyFeatureFlags.rolloutPercentage,
};

// Type exports for consuming code
export type SafetyFeatureFlagStatus = ReturnType<typeof getSafetyFeatureFlagStatus>;
