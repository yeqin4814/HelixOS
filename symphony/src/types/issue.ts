export interface Issue {
  id: string; // Stable tracker-internal ID
  identifier: string; // Human-readable ticket key (e.g., ABC-123)
  title: string;
  description: string | null;
  priority: number | null;
  state: string; // Current tracker state name
  branch_name: string | null;
  url: string | null;
  labels: string[];
  blocked_by: BlockerRef[];
  created_at: string | null;
  updated_at: string | null;
}

export interface BlockerRef {
  id: string | null;
  identifier: string | null;
  state: string | null;
}
