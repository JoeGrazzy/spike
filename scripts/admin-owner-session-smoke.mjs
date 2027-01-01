const required = ['SPIKE_SUPABASE_URL', 'SPIKE_SUPABASE_ANON_KEY', 'SPIKE_OWNER_ACCESS_TOKEN'];
const missing = required.filter((key) => !process.env[key]);
if (missing.length) {
  console.error(`Owner-session smoke test not run. Set: ${missing.join(', ')}`);
  process.exitCode = 2;
} else {
  const base = process.env.SPIKE_SUPABASE_URL.replace(/\/$/, '');
  const headers = {
    apikey: process.env.SPIKE_SUPABASE_ANON_KEY,
    Authorization: `Bearer ${process.env.SPIKE_OWNER_ACCESS_TOKEN}`,
    'Content-Type': 'application/json',
  };
  const fail = (message) => { console.error(`FAIL: ${message}`); process.exitCode = 1; };
  try {
    const userResponse = await fetch(`${base}/auth/v1/user`, { headers, cache: 'no-store' });
    if (!userResponse.ok) throw new Error(`Owner session rejected (${userResponse.status}).`);
    const user = await userResponse.json();
    if (String(user.email || '').toLowerCase() !== 'eletexjoeytex@gmail.com') throw new Error('Authenticated identity is not the configured SPIKE owner.');

    const jwtParts = process.env.SPIKE_OWNER_ACCESS_TOKEN.split('.');
    if (jwtParts.length !== 3 || !jwtParts[1]) throw new Error('Owner access token is not a JWT.');
    const payload = jwtParts[1].replace(/-/g, '+').replace(/_/g, '/');
    const claims = JSON.parse(Buffer.from(payload + '='.repeat((4 - payload.length % 4) % 4), 'base64').toString('utf8'));
    if (claims.aal !== 'aal2') throw new Error('Owner session is not AAL2; complete MFA and rerun this smoke test.');
    if (claims.sub !== user.id) throw new Error('JWT subject does not match the verified Auth user.');

    const profileResponse = await fetch(`${base}/rest/v1/profiles?select=id,role,account_status&id=eq.${encodeURIComponent(user.id)}`, { headers, cache: 'no-store' });
    if (!profileResponse.ok) throw new Error(`Owner profile verification failed (${profileResponse.status}).`);
    const profiles = await profileResponse.json();
    if (!Array.isArray(profiles) || profiles.length !== 1 || profiles[0].role !== 'admin' || profiles[0].account_status !== 'active') {
      throw new Error('Configured owner profile is missing, inactive or not assigned the owner admin role.');
    }

    const now = new Date();
    const start = new Date(now); start.setHours(0, 0, 0, 0);
    const end = new Date(start); end.setDate(end.getDate() + 1);
    const overviewResponse = await fetch(`${base}/rest/v1/rpc/spike_admin_get_platform_overview`, {
      method: 'POST', headers, cache: 'no-store',
      body: JSON.stringify({ p_today_start: start.toISOString(), p_today_end: end.toISOString() }),
    });
    if (!overviewResponse.ok) {
      const detail = (await overviewResponse.text()).slice(0, 500);
      throw new Error(`Owner/MFA-guarded Admin overview RPC failed (${overviewResponse.status}): ${detail}`);
    }
    const overview = await overviewResponse.json();
    if (!overview || typeof overview !== 'object') throw new Error('Admin overview returned an unexpected payload.');
    console.log('PASS: Auth session, configured owner identity, active admin profile, AAL2 claim and owner/MFA-guarded Admin overview RPC verified.');
  } catch (error) {
    fail(error?.message || 'Owner-session smoke test failed.');
  }
}
