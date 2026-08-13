import { apiRequest } from './client';

export function getWeekWorkspace(weekId: string | number) {
  return apiRequest(`/api/nre/trainee/weeks/${weekId}/workspace`);
}

export function markBriefViewed(weekId: string | number) {
  return apiRequest(`/api/nre/trainee/weeks/${weekId}/brief/viewed`, { method: 'POST' });
}
