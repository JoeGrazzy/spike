import { supabase } from './spike-supabase-client.js';

const $ = (id) => document.getElementById(id);
const form = $('resetForm');
const saveButton = $('saveBtn');
const passwordField = $('password');
const confirmField = $('confirm');
const status = $('status');
const confirmFeedback = $('confirmFeedback');
const RECOVERY_MARKER = 'spike.password-recovery.v1';
const RECOVERY_MARKER_MAX_AGE = 15 * 60 * 1000;
const requirementNodes = [
  $('r1'), $('r2'), $('r3'), $('r4'), $('r5')
];
const requirements = [
  { label: 'At least 8 characters', test: (value) => value.length >= 8 },
  { label: 'One uppercase letter', test: (value) => /[A-Z]/.test(value) },
  { label: 'One lowercase letter', test: (value) => /[a-z]/.test(value) },
  { label: 'One number', test: (value) => /\d/.test(value) },
  { label: 'One special character', test: (value) => /[^A-Za-z0-9]/.test(value) }
];

let recoveryAuthorized = false;
let authorizedUserId = '';
let isSubmitting = false;
let passwordUpdateCompleted = false;

function showStatus(message, type = 'info') {
  status.textContent = message;
  status.className = `status show ${type}`;
}

function showInvalidLink(message, type = 'error') {
  $('verifyingView').hidden = true;
  $('formView').hidden = true;
  $('invalidView').hidden = false;
  saveButton.disabled = true;
  showStatus(message, type);
}

function rememberRecovery(userId) {
  if (!userId) return false;
  recoveryAuthorized = true;
  authorizedUserId = userId;
  try {
    sessionStorage.setItem(RECOVERY_MARKER, JSON.stringify({ userId, verifiedAt: Date.now() }));
  } catch (_) {
    // The current page remains authorized in memory when storage is unavailable.
  }
  refreshFormState();
  return true;
}

function clearRecovery() {
  recoveryAuthorized = false;
  authorizedUserId = '';
  try { sessionStorage.removeItem(RECOVERY_MARKER); } catch (_) {}
  refreshFormState();
}

function restoreRecoveryFor(session) {
  if (!session?.user?.id) return false;
  try {
    const marker = JSON.parse(sessionStorage.getItem(RECOVERY_MARKER) || 'null');
    if (marker?.userId !== session.user.id || Date.now() - marker.verifiedAt > RECOVERY_MARKER_MAX_AGE) {
      sessionStorage.removeItem(RECOVERY_MARKER);
      return false;
    }
    recoveryAuthorized = true;
    authorizedUserId = marker.userId;
    return true;
  } catch (_) {
    return false;
  }
}

function passwordChecks(value) {
  return requirements.map((requirement) => requirement.test(value));
}

function refreshFormState() {
  const password = passwordField?.value || '';
  const confirmation = confirmField?.value || '';
  const checks = passwordChecks(password);
  passwordField?.setAttribute('aria-invalid', String(password.length > 0 && (password.length > 128 || !checks.every(Boolean))));
  confirmField?.setAttribute('aria-invalid', String(confirmation.length > 0 && confirmation !== password));
  requirementNodes.forEach((node, index) => {
    if (!node) return;
    const passed = checks[index];
    node.classList.toggle('ok', passed);
    node.textContent = `${passed ? '✓' : '○'} ${requirements[index].label}`;
    node.setAttribute('aria-label', `${requirements[index].label}: ${passed ? 'met' : 'not met'}`);
  });
  const passwordsMatch = confirmation.length > 0 && confirmation === password;
  if (confirmFeedback) {
    confirmFeedback.textContent = confirmation.length === 0
      ? ''
      : passwordsMatch ? 'Passwords match.' : 'Passwords do not match.';
    confirmFeedback.dataset.state = confirmation.length === 0 ? '' : passwordsMatch ? 'success' : 'error';
  }
  if (saveButton && !isSubmitting && !passwordUpdateCompleted) {
    saveButton.disabled = !recoveryAuthorized || password.length > 128 || !checks.every(Boolean) || !passwordsMatch;
  }
}

function cleanCallbackUrl() {
  const cleanUrl = new URL(location.href);
  ['code', 'sb_flow_id', 'password_recovery', 'token_hash', 'token', 'type', 'error', 'error_code', 'error_description'].forEach((key) => cleanUrl.searchParams.delete(key));
  cleanUrl.hash = '';
  history.replaceState(history.state, '', cleanUrl.href);
}

function authErrorMessage(error) {
  const message = String(error?.message || '').toLowerCase();
  if (/weak|password.*(short|character|length)/.test(message)) return 'That password does not meet the account security requirements. Check the password rules and try again.';
  if (/network|fetch|timeout|offline/.test(message)) return 'SPIKE could not reach the account service. Check your connection and try again.';
  if (/expired|invalid|verifier|code|token|session/.test(message)) return 'This recovery link is invalid or expired. Request a new password reset email.';
  return 'SPIKE could not update your password. Please try again.';
}

async function establishRecoverySession() {
  const url = new URL(location.href);
  const params = url.searchParams;
  const hash = new URLSearchParams(url.hash.replace(/^#/, ''));
  if (params.has('error') || params.has('error_code') || params.has('error_description')
    || hash.has('error') || hash.has('error_code') || hash.has('error_description')) {
    cleanCallbackUrl();
    throw new Error('This recovery link is invalid or expired. Request a new password reset email.');
  }

  const code = params.get('code');
  if (code) {
    const flowId = params.get('sb_flow_id');
    cleanCallbackUrl();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code, flowId ? { flowId } : undefined);
    if (error) throw error;
    // Supabase PKCE exchange returns the verified session, but does not
    // consistently expose a redirectType field across auth-js versions.
    // The one-time PKCE code is only accepted on this dedicated recovery
    // route, so require a real exchanged user session instead of that field.
    if (!data?.session?.user?.id) {
      throw new Error('This recovery link did not create a verified session. Request a new password reset email.');
    }
    rememberRecovery(data.session.user.id);
    return data.session;
  }

  const tokenHash = params.get('token_hash');
  if (params.get('type') === 'recovery' && tokenHash) {
    cleanCallbackUrl();
    const { data, error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: 'recovery' });
    if (error) throw error;
    if (!data?.session?.user?.id) throw new Error('This recovery link is invalid or expired. Request a new password reset email.');
    rememberRecovery(data.session.user.id);
    return data.session;
  }

  const accessToken = hash.get('access_token');
  const refreshToken = hash.get('refresh_token');
  if (hash.get('type') === 'recovery' && accessToken && refreshToken) {
    cleanCallbackUrl();
    const { data, error } = await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
    if (error) throw error;
    if (!data?.session?.user?.id) throw new Error('This recovery link is invalid or expired. Request a new password reset email.');
    rememberRecovery(data.session.user.id);
    return data.session;
  }

  return null;
}

const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
  if (event === 'PASSWORD_RECOVERY' && session?.user?.id) {
    rememberRecovery(session.user.id);
    showStatus('Recovery link verified. Choose a new password.', 'success');
  } else if (event === 'SIGNED_OUT') {
    clearRecovery();
  } else if (event === 'SIGNED_IN' && authorizedUserId && session?.user?.id !== authorizedUserId) {
    clearRecovery();
  }
});
window.addEventListener('pagehide', event => { if (!event.persisted) authListener?.subscription?.unsubscribe(); });

document.querySelectorAll('[data-target]').forEach((button) => button.addEventListener('click', () => {
  const input = $(button.dataset.target);
  if (!input) return;
  const reveal = input.type === 'password';
  input.type = reveal ? 'text' : 'password';
  button.textContent = reveal ? 'Hide' : 'Show';
  button.setAttribute('aria-pressed', String(reveal));
  button.setAttribute('aria-label', `${reveal ? 'Hide' : 'Show'} ${input.id === 'confirm' ? 'confirmation' : 'new'} password`);
}));

passwordField?.addEventListener('input', refreshFormState);
confirmField?.addEventListener('input', refreshFormState);

form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (isSubmitting || passwordUpdateCompleted) return;
  refreshFormState();
  if (!recoveryAuthorized || !authorizedUserId) {
    showStatus('Open this page from a valid password reset email. A normal signed-in session cannot reset a password here.', 'error');
    return;
  }

  const password = passwordField.value;
  const confirmation = confirmField.value;
  if (password.length > 128 || !passwordChecks(password).every(Boolean)) {
    showStatus('Use at least 8 characters with uppercase and lowercase letters, a number, and a special character.', 'error');
    passwordField.focus();
    return;
  }
  if (password !== confirmation) {
    showStatus('The passwords do not match. Check the confirmation field and try again.', 'error');
    confirmField.focus();
    return;
  }

  isSubmitting = true;
  passwordField.disabled = true;
  confirmField.disabled = true;
  saveButton.disabled = true;
  saveButton.textContent = 'Saving…';
  try {
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError) throw userError;
    if (userData?.user?.id !== authorizedUserId) {
      clearRecovery();
      throw new Error('This recovery link is invalid or expired. Request a new password reset email.');
    }

    const { data, error } = await supabase.auth.updateUser({ password });
    if (error) throw error;
    if (!data?.user?.id || data.user.id !== authorizedUserId) {
      throw new Error('SPIKE could not confirm the password update. Please try again.');
    }

    passwordUpdateCompleted = true;
    clearRecovery();
    form?.reset?.();
    $('formView').hidden = true;
    $('verifyingView').hidden = true;
    $('invalidView').hidden = true;
    $('doneView').hidden = false;
    showStatus('Your password has been updated. Returning you to sign in…', 'success');
    try { sessionStorage.removeItem(RECOVERY_MARKER); } catch (_) {}
    try { await supabase.auth.signOut({ scope: 'local' }); } catch (_) {}
    window.setTimeout(() => {
      const signInUrl = new URL('/index.html', location.href);
      signInUrl.searchParams.set('password_reset', 'success');
      signInUrl.searchParams.set('signed_out', '1');
      location.replace(signInUrl.href);
    }, 1400);
  } catch (error) {
    showStatus(authErrorMessage(error), 'error');
    passwordField.disabled = false;
    confirmField.disabled = false;
    passwordField.focus();
  } finally {
    isSubmitting = false;
    refreshFormState();
    if (saveButton.textContent === 'Saving…') saveButton.textContent = 'Save New Password';
  }
});

$('backBtn')?.addEventListener('click', () => location.replace('/index.html'));
$('continueBtn')?.addEventListener('click', () => location.replace('/index.html?signed_out=1'));

async function initialize() {
  try {
    const sessionFromLink = await establishRecoverySession();
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    const session = sessionFromLink || data?.session;
    const verified = session?.user?.id
      ? (recoveryAuthorized && authorizedUserId === session.user.id) || restoreRecoveryFor(session)
      : false;
    if (!verified) {
      clearRecovery();
      showInvalidLink('Open this page from a valid password reset email. A normal signed-in session is not enough to reset your password.', 'info');
      return;
    }
    $('verifyingView').hidden = true;
    $('invalidView').hidden = true;
    $('formView').hidden = false;
    showStatus('Recovery link verified. Choose a new password.', 'success');
    refreshFormState();
  } catch (error) {
    clearRecovery();
    showInvalidLink(authErrorMessage(error), 'error');
  }
}

refreshFormState();
showStatus('Verifying your secure recovery link…', 'info');
void initialize();
