import { supabase } from './spike-supabase-client.js';

const $ = (id) => document.getElementById(id);
const form = $('recoveryRequestForm');
const emailField = $('recoveryEmail');
const sendButton = $('sendRecoveryBtn');
const sentView = $('sentView');
const status = $('status');
let lastEmail = '';
let requestInProgress = false;
let lastRequestAt = 0;
const REQUEST_COOLDOWN_MS = 30_000;

function showStatus(message, kind = 'info') {
  status.textContent = message;
  status.className = `status show ${kind}`;
}
function clearStatus() {
  status.textContent = '';
  status.className = 'status';
}
function validEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || '').trim());
}
function setBusy(button, busy, label) {
  if (!button) return;
  button.disabled = busy;
  const text = button.querySelector('.button-label');
  if (text) {
    if (busy) {
      button.dataset.idleLabel ||= text.textContent;
      text.textContent = label;
    } else {
      text.textContent = button.dataset.idleLabel || text.textContent;
      delete button.dataset.idleLabel;
    }
  }
}
function showSent(email) {
  lastEmail = email;
  $('sentEmail').textContent = email;
  form.hidden = true;
  sentView.hidden = false;
  clearStatus();
  $('resendRecoveryBtn').focus();
}
function showRequestForm() {
  sentView.hidden = true;
  form.hidden = false;
  clearStatus();
  emailField.focus();
}
async function requestRecovery(email, button, resend = false) {
  if (requestInProgress) return;
  const now = Date.now();
  const remaining = REQUEST_COOLDOWN_MS - (now - lastRequestAt);
  if (resend && remaining > 0) {
    showStatus(`Please wait ${Math.ceil(remaining / 1000)} seconds before requesting another email.`, 'info');
    return;
  }
  requestInProgress = true;
  setBusy(button, true, resend ? 'Sending again…' : 'Sending secure link…');
  try {
    const redirectTo = new URL('/recovery_password.html', location.origin).href; // Must be allowlisted in Supabase Auth → URL Configuration.
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
    if (error) throw error;
    lastRequestAt = Date.now();
    showSent(email);
  } catch (error) {
    const message = String(error?.message || '').toLowerCase();
    if (/rate limit|too many requests/.test(message)) {
      showStatus('Too many recovery requests. Please wait a little before trying again.', 'error');
    } else if (/redirect.*(not allowed|invalid)|not whitelisted/.test(message)) {
      showStatus('SPIKE recovery is not fully configured yet. Please try again later or contact support.', 'error');
    } else if (/network|fetch|timeout|offline/.test(message)) {
      showStatus('SPIKE could not reach the account service. Check your connection and try again.', 'error');
    } else {
      showStatus('SPIKE could not send the recovery email. Please try again.', 'error');
    }
  } finally {
    requestInProgress = false;
    setBusy(button, false);
  }
}

form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearStatus();
  const email = String(emailField.value || '').trim().toLowerCase();
  if (!validEmail(email)) {
    emailField.setAttribute('aria-invalid', 'true');
    showStatus('Enter a valid email address to continue.', 'error');
    emailField.focus();
    return;
  }
  emailField.setAttribute('aria-invalid', 'false');
  await requestRecovery(email, sendButton);
});
emailField?.addEventListener('input', () => emailField.setAttribute('aria-invalid', 'false'));
$('resendRecoveryBtn')?.addEventListener('click', () => {
  if (validEmail(lastEmail)) void requestRecovery(lastEmail, $('resendRecoveryBtn'), true);
});
$('changeEmailBtn')?.addEventListener('click', showRequestForm);
