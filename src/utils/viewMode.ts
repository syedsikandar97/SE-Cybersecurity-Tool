import { UserInfo } from '../engine/types';

export const ADMIN_PASSWORD = 'ADMIN-786';

/** Expert validator or results-page admin unlock — show marks, resilience metrics, and technical details */
export function showDetailView(userInfo: UserInfo | null, resultsAdminUnlocked = false): boolean {
  if (!userInfo) return false;
  return userInfo.isExpertReview || resultsAdminUnlocked;
}

export function getModeLabel(userInfo: UserInfo | null): string | null {
  if (!userInfo) return null;
  if (userInfo.isExpertReview) return 'Expert Mode';
  return null;
}
