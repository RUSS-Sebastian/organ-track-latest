export const DRAFT_PREFIX = "draft_organ_";

export function getUserDrafts(userId) {
  const drafts = [];

  Object.keys(localStorage).forEach((key) => {
    if (key.startsWith("draft_organ_") && key.endsWith(`_user_${userId}`)) {
      try {
        const parsed = JSON.parse(localStorage.getItem(key));
        drafts.push(parsed);
      } catch {
        // Ignore malformed localStorage drafts
      }
    }
  });

  return drafts;
}

export function deleteDraft(organId, userId) {
  const key = getDraftKey(organId, userId);
  if (key) localStorage.removeItem(key);
}

/**
 * A daily draft is saved with the user's gender. A draft saved for the other
 * gender (the user changed it in Settings) holds answers to questions that
 * are no longer asked. Older drafts without a gender are accepted.
 */
export function draftMatchesGender(draft, gender) {
  return !draft?.gender || draft.gender === gender;
}

export const getDraftKey = (organId, userId) => {
  if (!userId) return null;
  return `draft_organ_${organId}_user_${userId}`;
};
