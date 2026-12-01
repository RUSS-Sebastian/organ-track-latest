// Keeps the passwords typed on the sign-up form while the user reads the
// Terms page. They stay in memory only (gone on reload) instead of being put
// into router state, which the browser saves in its history.

let draft = null;

export function savePasswordDraft(password, confirmPassword) {
  draft = { password, confirmPassword };
}

export function peekPasswordDraft() {
  return draft;
}

export function clearPasswordDraft() {
  draft = null;
}
