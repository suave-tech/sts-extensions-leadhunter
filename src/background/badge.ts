import { BADGE_COLOR, BADGE_DETECTED_TEXT } from '../constants';

export async function refreshGlobalBadge(count: number): Promise<void> {
  chrome.action.setBadgeText({ text: count > 0 ? String(count) : '' });
  chrome.action.setBadgeBackgroundColor({ color: BADGE_COLOR });
}

export function setTabDetectedBadge(tabId: number): void {
  chrome.action.setBadgeText({ text: BADGE_DETECTED_TEXT, tabId });
  chrome.action.setBadgeBackgroundColor({ color: BADGE_COLOR, tabId });
}
