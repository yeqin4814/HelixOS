export class OptimisticLockError extends Error {
  public currentVersion: string;
  public expectedVersion: string;

  constructor(currentVersion: string, expectedVersion: string) {
    super(
      `Version conflict: expected ${expectedVersion}, but current is ${currentVersion}`
    );
    this.name = 'OptimisticLockError';
    this.currentVersion = currentVersion;
    this.expectedVersion = expectedVersion;
  }
}

export function checkLockStatus(lockStatus: string): void {
  if (lockStatus === 'locked') {
    throw new Error('Study is locked and cannot be modified');
  }
  if (lockStatus === 'frozen') {
    throw new Error('Study is frozen and cannot be modified');
  }
}

export function checkVersion(
  currentVersion: string,
  expectedVersion: string
): void {
  if (currentVersion !== expectedVersion) {
    throw new OptimisticLockError(currentVersion, expectedVersion);
  }
}

export function incrementVersion(version: string): string {
  const parts = version.split('.');
  if (parts.length !== 3 || parts.some((p) => isNaN(Number(p)))) {
    return '1.0.1';
  }
  const patch = Number(parts[2]) + 1;
  return `${parts[0]}.${parts[1]}.${patch}`;
}
