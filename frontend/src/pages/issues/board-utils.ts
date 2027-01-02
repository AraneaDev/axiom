import { PRIORITY_LABELS } from '@/lib/constants';
import { ISSUE_TYPE_TONE, PRIORITY_TONE } from '@/lib/issue-colors';
import type { Issue } from '@/lib/types';

import type { Filters } from './BoardFilters';

export const PRIORITY_CARD_COLORS: Record<string, string> = {
  CRITICAL: PRIORITY_TONE.CRITICAL.cssVar,
  HIGH: PRIORITY_TONE.HIGH.cssVar,
  MEDIUM: PRIORITY_TONE.MEDIUM.cssVar,
  LOW: PRIORITY_TONE.LOW.cssVar,
};

export const TYPE_CARD_COLORS: Record<string, string> = {
  BUG: ISSUE_TYPE_TONE.BUG.cssVar,
  STORY: ISSUE_TYPE_TONE.STORY.cssVar,
  TASK: ISSUE_TYPE_TONE.TASK.cssVar,
  EPIC: ISSUE_TYPE_TONE.EPIC.cssVar,
};

export const PRIORITY_LEGEND: { key: string; label: string; color: string }[] = [
  { key: 'CRITICAL', label: 'Critical', color: PRIORITY_TONE.CRITICAL.cssVar },
  { key: 'HIGH', label: 'High', color: PRIORITY_TONE.HIGH.cssVar },
  { key: 'MEDIUM', label: 'Medium', color: PRIORITY_TONE.MEDIUM.cssVar },
  { key: 'LOW', label: 'Low', color: PRIORITY_TONE.LOW.cssVar },
];

export const TYPE_LEGEND: { key: string; label: string; color: string }[] = [
  { key: 'BUG', label: 'Bug', color: ISSUE_TYPE_TONE.BUG.cssVar },
  { key: 'STORY', label: 'Story', color: ISSUE_TYPE_TONE.STORY.cssVar },
  { key: 'TASK', label: 'Task', color: ISSUE_TYPE_TONE.TASK.cssVar },
  { key: 'EPIC', label: 'Epic', color: ISSUE_TYPE_TONE.EPIC.cssVar },
];

export interface SwimLane {
  key: string;
  label: string;
  issues: Issue[];
}

/**
 *
 * @param issues
 * @param filters
 */
/**
 *
 * @param issues
 * @param filters
 */
export function applyFilters(issues: Issue[], filters: Filters): Issue[] {
  let result = issues;
  if (filters.assignee.length > 0)
    result = result.filter((i) => i.assignee && filters.assignee.includes(i.assignee.id));
  if (filters.priority.length > 0)
    result = result.filter((i) => filters.priority.includes(i.priority));
  if (filters.label.length > 0)
    /**
     *
     * @param issues
     * @param groupBy
     */
    result = result.filter((i) => i.labels?.some((l) => filters.label.includes(l.id)));
  if (filters.type.length > 0) result = result.filter((i) => filters.type.includes(i.type));
  return result;
}

/**
 *
 * @param issues
 * @param groupBy
 */
export function groupIssues(issues: Issue[], groupBy: string): SwimLane[] {
  if (groupBy === 'none') return [{ key: '__all', label: '', issues }];

  const groups = new Map<string, { label: string; issues: Issue[] }>();

  for (const issue of issues) {
    let key: string;
    let label: string;

    switch (groupBy) {
      case 'assignee':
        key = issue.assignee?.id ?? '__unassigned';
        label = issue.assignee?.displayName ?? 'Unassigned';
        break;
      case 'priority':
        key = issue.priority;
        label = PRIORITY_LABELS[issue.priority as keyof typeof PRIORITY_LABELS] ?? issue.priority;
        break;
      case 'epic':
        key = issue.parentId ?? '__no-epic';
        label = issue.parent?.title ?? 'No Epic';
        break;
      default:
        key = '__all';
        label = '';
    }

    if (!groups.has(key)) groups.set(key, { label, issues: [] });
    groups.get(key)!.issues.push(issue);
  }

  return Array.from(groups.entries()).map(([key, val]) => ({
    key,
    label: val.label,
    issues: val.issues,
  }));
}
