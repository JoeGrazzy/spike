/* SPIKE Entry Authentication Controller (classic script — works on HTTPS, localhost,
 * Android WebViews, HopWeb, and local file previews with zero dynamic ES module failure).
 */
(() => {
  'use strict';

  const initAuth = () => {
    if (window.SPIKE_AUTH_READY) return true;
    const supabase = window.SPIKE_SUPABASE;
    if (!supabase || !supabase.auth) return false;
    const $ = (id) => document.getElementById(id);
    const status = $('status');
    const setStatus = (message, kind = 'info') => {
      if (!status) return;
      status.textContent = message;
      status.className = `status show ${kind}`;
    };
    const clearStatus = () => {
      if (status) {
        status.textContent = '';
        status.className = 'status';
      }
    };
    const validEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || '').trim());
    const markInvalid = (input, invalid) => {
      if (!input) return;
      input.setAttribute('aria-invalid', String(Boolean(invalid)));
      if (invalid) input.dataset.invalid = 'true';
      else delete input.dataset.invalid;
    };
    const focusField = (input) => {
      input?.focus({ preventScroll: false });
      const reduceMotion = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      input?.scrollIntoView?.({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
    };

    /* ── Safe destination & MFA check (mirrors js/spike-mfa.js) ─────────── */
    const safeAuthDestination = (destination = 'feed.html') => {
      const fallback = 'feed.html';
      try {
        const base = (location.origin && location.origin !== 'null') ? location.origin : location.href;
        const url = new URL(String(destination || fallback), base);
        if (location.origin && location.origin !== 'null' && url.origin !== location.origin) return fallback;
        const path = url.pathname.replace(/^\/+/, '');
        const cleanPath = path.includes('/') ? path.slice(path.lastIndexOf('/') + 1) : path;
        if (!/^[a-z0-9][a-z0-9._-]*\.html$/i.test(cleanPath) || path.includes('..')) return fallback;
        if (['index.html', 'mfa.html', 'password_reset.html', 'recovery_password.html', 'reset-password.html'].includes(cleanPath.toLowerCase())) return fallback;
        return `${cleanPath}${url.search}${url.hash}`;
      } catch (_) {
        return fallback;
      }
    };

    const needsMfaChallenge = async () => {
      if (!supabase.auth.mfa || typeof supabase.auth.mfa.getAuthenticatorAssuranceLevel !== 'function') return false;
      const { data, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (error) throw error;
      return Boolean(data && data.currentLevel !== data.nextLevel && data.nextLevel === 'aal2');
    };

    const continueAfterAuth = async (destination = 'feed.html') => {
      const safeDestination = safeAuthDestination(destination);
      if (await needsMfaChallenge()) location.replace(`mfa.html?next=${encodeURIComponent(safeDestination)}`);
      else location.replace(new URL(safeDestination, location.href).href);
    };

    /* ── UI Helpers ─────────────────────────────────────────────────────── */
    const updatePasswordMeter = () => {
      const input = $('regPassword');
      if (!input) return;
      const value = input.value;
      const checks = [
        value.length >= 8,
        /[a-z]/.test(value) && /[A-Z]/.test(value),
        /\d/.test(value),
        /[^A-Za-z0-9]/.test(value)
      ];
      checks.forEach((ok, i) => {
        const item = $(`r${i + 1}`);
        item?.classList.toggle('ok', ok);
        if (item) {
          item.textContent = `${ok ? '✓' : '○'} ${['8+ characters', 'Upper & lowercase', 'Contains a number', 'Special character'][i]}`;
        }
      });
      const score = checks.filter(Boolean).length;
      document.querySelectorAll('.strength-bars span').forEach((bar, i) => bar.classList.toggle('on', i < score));
      const label = $('strengthText');
      if (label) {
        label.textContent = !value
          ? 'Use 8+ characters'
          : ['Needs improvement', 'Getting stronger', 'Good password', 'Strong password'][Math.max(0, score - 1)];
      }
    };

    const withTimeout = (promise, ms, message) => {
      let timer;
      return Promise.race([
        promise,
        new Promise((_, reject) => {
          timer = window.setTimeout(() => reject(new Error(message)), ms);
        })
      ]).finally(() => window.clearTimeout(timer));
    };

    const busy = (button, value, label) => {
      if (!button) return;
      button.disabled = Boolean(value);
      button.setAttribute('aria-busy', String(Boolean(value)));
      button.classList.toggle('loading', Boolean(value));
      if (value) {
        if (!Object.hasOwn(button.dataset, 'originalMarkup')) button.dataset.originalMarkup = button.innerHTML;
        const span = document.createElement('span');
        span.textContent = label || 'Please wait…';
        button.replaceChildren(span);
      } else if (Object.hasOwn(button.dataset, 'originalMarkup')) {
        button.innerHTML = button.dataset.originalMarkup;
        delete button.dataset.originalMarkup;
      }
    };

    const showPanel = (id) => {
      document.querySelectorAll('.panel').forEach((panel) => {
        const active = panel.id === id;
        panel.classList.toggle('active', active);
        panel.setAttribute('aria-hidden', String(!active));
      });
      $('loginTab')?.classList.toggle('active', id === 'loginPanel');
      $('registerTab')?.classList.toggle('active', id === 'registerPanel');
      $('loginTab')?.setAttribute('aria-selected', String(id === 'loginPanel'));
      $('registerTab')?.setAttribute('aria-selected', String(id === 'registerPanel'));
      $('loginTab')?.setAttribute('tabindex', id === 'loginPanel' ? '0' : '-1');
      $('registerTab')?.setAttribute('tabindex', id === 'registerPanel' ? '0' : '-1');
      const creatingAccount = id === 'registerPanel';
      const googleLabel = $('googleLoginBtn')?.querySelector?.('span');
      const githubLabel = $('githubLoginBtn')?.querySelector?.('span');
      if (googleLabel) googleLabel.textContent = creatingAccount ? 'Sign up with Google' : 'Continue with Google';
      if (githubLabel) githubLabel.textContent = creatingAccount ? 'Sign up with GitHub' : 'Continue with GitHub';
      const providerTerms = document.querySelector?.('.provider-terms');
      if (providerTerms) providerTerms.innerHTML = creatingAccount
        ? 'New to SPIKE? Your account will be created securely with your chosen provider. By continuing, you agree to our <a href="legal-center.html">Terms</a> and <a href="policy.html">Privacy Policy</a>.'
        : 'Use your Google or GitHub account to securely sign in to SPIKE.';
      clearStatus();
    };

    const friendlyError = (error) => {
      const message = String(error?.message || 'Something went wrong. Please try again.');
      if (/invalid login credentials/i.test(message)) return 'Email or password is incorrect.';
      if (/email not confirmed/i.test(message)) return 'This account is awaiting email confirmation. Contact SPIKE support if you cannot sign in.';
      if (/user already registered/i.test(message)) return 'An account already exists for this email. Try signing in.';
      if (/password should be at least/i.test(message)) return 'Choose a stronger password with at least 8 characters.';
      if (/failed to fetch|networkerror|load failed/i.test(message)) return 'Network error. Check your internet connection and try again.';
      return message;
    };

    let redirectInProgress = false;
    const postAuthDestination = () => safeAuthDestination(new URLSearchParams(location.search).get('next') || 'feed.html');
    const redirectToApp = async () => {
      if (redirectInProgress) return;
      redirectInProgress = true;
      setStatus('Checking your secure sign-in…');
      try {
        await withTimeout(continueAfterAuth(postAuthDestination()), 12000, 'The security check is taking too long. Check your connection and try again.');
      } catch (error) {
        redirectInProgress = false;
        throw error;
      }
    };

    /* ── Panel Navigation & Form Wiring ─────────────────────────────────── */
    $('loginTab')?.addEventListener('click', () => showPanel('loginPanel'));
    $('registerTab')?.addEventListener('click', () => showPanel('registerPanel'));
    $('loginTab')?.addEventListener('keydown', (event) => {
      if (['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) {
        event.preventDefault();
        const target = event.key === 'Home' || event.key === 'ArrowLeft' ? $('loginTab') : $('registerTab');
        showPanel(target === $('loginTab') ? 'loginPanel' : 'registerPanel');
        target?.focus();
      }
    });
    $('registerTab')?.addEventListener('keydown', (event) => {
      if (['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) {
        event.preventDefault();
        const target = event.key === 'End' || event.key === 'ArrowRight' ? $('registerTab') : $('loginTab');
        showPanel(target === $('loginTab') ? 'loginPanel' : 'registerPanel');
        target?.focus();
      }
    });
    $('goCreate')?.addEventListener('click', () => showPanel('registerPanel'));
    $('goLogin')?.addEventListener('click', () => showPanel('loginPanel'));
    $('passwordHelpBtn')?.addEventListener('click', () => {
      const panel = $('passwordRequirements');
      const open = panel?.classList.toggle('open') || false;
      $('passwordHelpBtn')?.setAttribute('aria-expanded', String(open));
    });
    $('regPassword')?.addEventListener('input', updatePasswordMeter);
    $('regEmail')?.addEventListener('input', (event) => markInvalid(event.currentTarget, event.currentTarget.value && !validEmail(event.currentTarget.value)));
    $('loginEmail')?.addEventListener('input', (event) => markInvalid(event.currentTarget, event.currentTarget.value && !validEmail(event.currentTarget.value)));
    $('regConfirm')?.addEventListener('input', (event) => markInvalid(event.currentTarget, event.currentTarget.value && event.currentTarget.value !== $('regPassword')?.value));
    updatePasswordMeter();
    showPanel('loginPanel');

    document.querySelectorAll('[data-target]').forEach((button) => {
      button.addEventListener('click', () => {
        const input = $(button.dataset.target);
        if (!input) return;
        input.type = input.type === 'password' ? 'text' : 'password';
        button.textContent = input.type === 'password' ? 'Show' : 'Hide';
      });
    });

    /* ── Sign In ────────────────────────────────────────────────────────── */
    $('loginForm')?.addEventListener('submit', async (event) => {
      event.preventDefault();
      clearStatus();
      const button = $('loginBtn');
      const email = String($('loginEmail')?.value || '').trim().toLowerCase();
      const password = $('loginPassword')?.value;
      if (!validEmail(email)) {
        markInvalid($('loginEmail'), true);
        setStatus('Enter a valid email address.', 'error');
        focusField($('loginEmail'));
        return;
      }
      markInvalid($('loginEmail'), false);
      if (!password) {
        setStatus('Enter your password.', 'error');
        focusField($('loginPassword'));
        return;
      }
      busy(button, true, 'Signing in…');
      try {
        const { data, error } = await withTimeout(
          supabase.auth.signInWithPassword({ email, password }),
          15000,
          'Sign-in is taking too long. Check your internet connection and try again.'
        );
        if (error) throw error;
        window.SPIKE_ACCOUNT_MANAGER?.rememberSession(data?.session);
        await redirectToApp();
      } catch (error) {
        setStatus(friendlyError(error), 'error');
      } finally {
        busy(button, false);
      }
    });

    /* ── Registration ───────────────────────────────────────────────────── */
    async function showWelcome(user) {
      let spikeId = 'Your SPIKE ID is being prepared';
      try {
        const { data } = await supabase.from('profiles').select('spike_id').eq('id', user.id).maybeSingle();
        if (data?.spike_id) spikeId = data.spike_id;
      } catch (_) {}
      const spidEl = $('spidValue');
      const introEl = $('welcomeIntro');
      if (spidEl) spidEl.textContent = spikeId;
      if (introEl) introEl.textContent = 'Your account is ready.';
      $('successModal')?.classList.add('show');
    }

    $('registerForm')?.addEventListener('submit', async (event) => {
      event.preventDefault();
      clearStatus();
      const button = $('registerBtn');
      const name = $('regName')?.value.trim();
      const email = String($('regEmail')?.value || '').trim().toLowerCase();
      const password = $('regPassword')?.value;
      const confirm = $('regConfirm')?.value;
      if (!name || name.length < 2) {
        setStatus('Enter your full name.', 'error');
        focusField($('regName'));
        return;
      }
      if (!validEmail(email)) {
        markInvalid($('regEmail'), true);
        setStatus('Enter a valid email address.', 'error');
        focusField($('regEmail'));
        return;
      }
      markInvalid($('regEmail'), false);
      if (!password || password.length < 8) {
        setStatus('Your password must contain at least 8 characters.', 'error');
        focusField($('regPassword'));
        return;
      }
      if (password !== confirm) {
        markInvalid($('regConfirm'), true);
        setStatus('Your passwords do not match.', 'error');
        focusField($('regConfirm'));
        return;
      }
      markInvalid($('regConfirm'), false);
      if (!$('terms')?.checked) {
        setStatus('Please accept the Terms and Privacy Policy to continue.', 'error');
        $('terms')?.focus();
        return;
      }
      busy(button, true, 'Creating account…');
      try {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { display_name: name } }
        });
        if (error) throw error;
        if (!data.session || !data.user) {
          throw new Error('SPIKE could not start your session. Email confirmation is still enabled in the Supabase project. Disable Confirm email in Authentication → Sign In / Providers → Email, save, then try again.');
        }
        window.SPIKE_ACCOUNT_MANAGER?.rememberSession(data.session);
        await showWelcome(data.user);
      } catch (error) {
        setStatus(friendlyError(error), 'error');
      } finally {
        busy(button, false);
      }
    });

    /* Password recovery is handled exclusively by password_reset.html and recovery_password.html. */

    /* ── Welcome Modal Actions ──────────────────────────────────────────── */
    $('copySpid')?.addEventListener('click', async () => {
      const value = $('spidValue')?.textContent || '';
      try {
        if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(value);
        setStatus('SPIKE ID copied.', 'success');
      } catch (_) {
        setStatus('Select and copy your SPIKE ID.', 'info');
      }
    });
    $('continueBtn')?.addEventListener('click', redirectToApp);

    /* ── OAuth Providers ────────────────────────────────────────────────── */
    const oauthButtons = {
      google: $('googleLoginBtn'),
      github: $('githubLoginBtn')
    };
    let oauthInProgress = false;
    async function oauth(provider, button) {
      if (oauthInProgress) return;
      oauthInProgress = true;
      clearStatus();
      Object.values(oauthButtons).forEach((item) => {
        busy(item, true, provider === 'google' ? 'Connecting to Google…' : 'Connecting to GitHub…');
      });
      try {
        const callback = new URL('/', location.origin && location.origin !== 'null' ? location.origin : location.href);
        callback.searchParams.set('auth_callback', '1');
        callback.searchParams.set('next', postAuthDestination());
        const { error } = await withTimeout(
          supabase.auth.signInWithOAuth({ provider, options: { redirectTo: callback.toString(), queryParams: new URLSearchParams(location.search).get('manage_accounts') === '1' ? { prompt: 'select_account' } : undefined } }),
          20000,
          `Could not start ${provider === 'google' ? 'Google' : 'GitHub'} sign-in. Check your connection and try again.`
        );
        if (error) throw error;
      } catch (error) {
        oauthInProgress = false;
        Object.values(oauthButtons).forEach((item) => busy(item, false));
        setStatus(friendlyError(error), 'error');
      }
    }
    for (const [provider, button] of Object.entries(oauthButtons)) {
      button?.addEventListener('click', () => oauth(provider, button));
    }

    /* ── Initial Session Check ──────────────────────────────────────────── */
    const searchParams = new URLSearchParams(location.search);
    const signedOutLanding = searchParams.get('signed_out') === '1';
    const explicitLoginLanding = searchParams.get('show_login') === '1' || searchParams.get('manage_accounts') === '1';
    if (searchParams.get('password_reset') === 'success') {
      setStatus('Your password was updated. Sign in with your new password.', 'success');
    }
    const oauthCallback = searchParams.get('auth_callback') === '1';
    const revealEntry = () => {
      document.body?.classList?.remove('spike-session-checking');
      document.body?.removeAttribute?.('aria-busy');
    };
    if (signedOutLanding || explicitLoginLanding) {
      // The Worker launcher already resolved the session before routing here.
      // An intentional sign-out also lands directly on the sign-in form.
      revealEntry();
    } else {
      // Direct index.html fallback: resolve the session before revealing the form.
      withTimeout(supabase.auth.getSession(), 15000, 'Session check timed out. Please try signing in again.')
        .then(({ data, error }) => {
          if (error) throw error;
          if (data?.session) window.SPIKE_ACCOUNT_MANAGER?.rememberSession(data.session);
          if (data?.session && !explicitLoginLanding) return redirectToApp();
          revealEntry();
          if (oauthCallback) setStatus('Sign-in did not complete. Please try Google or GitHub again.', 'error');
        })
        .catch((error) => {
          console.warn('[SPIKE sign-in session check]', error);
          revealEntry();
          if (status && !status.textContent) {
            setStatus(friendlyError(error) || 'Could not check your session. Please try again.', 'error');
          }
        });
    }

    window.SPIKE_AUTH_READY = true;
    return true;
  };

  window.SPIKE_INIT_AUTH = initAuth;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { initAuth(); }, { once: true });
  } else {
    initAuth();
  }
})();
