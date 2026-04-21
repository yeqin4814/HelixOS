export interface BundleBudget {
  name: string;
  maxSizeKB: number;
  warnSizeKB: number;
}

export interface BundleCheckResult {
  name: string;
  sizeKB: number;
  budget: BundleBudget;
  status: 'ok' | 'warn' | 'over';
}

export const DEFAULT_BUDGETS: BundleBudget[] = [
  { name: 'main', maxSizeKB: 250, warnSizeKB: 200 },
  { name: 'vendor', maxSizeKB: 500, warnSizeKB: 400 },
  { name: 'total-first-load', maxSizeKB: 1000, warnSizeKB: 800 },
];

const FALLBACK_BUDGET: BundleBudget = {
  name: 'default',
  maxSizeKB: 300,
  warnSizeKB: 200,
};

export function checkBundleBudget(
  name: string,
  sizeKB: number,
  budgets: BundleBudget[] = DEFAULT_BUDGETS
): BundleCheckResult {
  const budget = budgets.find((b) => b.name === name) ?? {
    ...FALLBACK_BUDGET,
    name,
  };

  let status: BundleCheckResult['status'];
  if (sizeKB > budget.maxSizeKB) {
    status = 'over';
  } else if (sizeKB > budget.warnSizeKB) {
    status = 'warn';
  } else {
    status = 'ok';
  }

  return { name, sizeKB, budget, status };
}

export function formatBundleReport(results: BundleCheckResult[]): string {
  const lines = results.map((r) => {
    const icon = r.status === 'over' ? '❌ OVER' : r.status === 'warn' ? '⚠️  WARN' : '✅ OK';
    return `${icon}  ${r.name}: ${r.sizeKB}KB / ${r.budget.maxSizeKB}KB`;
  });
  return ['Bundle Size Report', '==================', ...lines].join('\n');
}
