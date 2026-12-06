#!/usr/bin/env node
/**
 * One-off: gets the Google refresh token the booking form needs.
 *
 *   node scripts/google-auth.mjs
 *
 * Reads GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET from .env.local (or the
 * environment), opens a local page to sign in with the company's Google
 * account, and prints the GOOGLE_REFRESH_TOKEN to paste into .env.local.
 * See .env.example for creating the OAuth client.
 */
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';

const env = { ...process.env };
try {
  for (const line of readFileSync(new URL('../.env.local', import.meta.url), 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !env[m[1]]) env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
} catch {
  /* no .env.local: rely on the environment */
}

const { GOOGLE_CLIENT_ID: clientId, GOOGLE_CLIENT_SECRET: clientSecret } = env;
if (!clientId || !clientSecret) {
  console.error('Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env.local first (see .env.example).');
  process.exit(1);
}

const PORT = 53682;
const redirectUri = `http://127.0.0.1:${PORT}/callback`;
/* the calendar (events, free/busy) and Drive, limited to the files the site creates (booking folders) */
const scopes = [
  'https://www.googleapis.com/auth/calendar.events',
  'https://www.googleapis.com/auth/calendar.freebusy',
  'https://www.googleapis.com/auth/drive.file',
];
const authUrl =
  'https://accounts.google.com/o/oauth2/v2/auth?' +
  new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: scopes.join(' '),
    access_type: 'offline',
    prompt: 'consent',
  });

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', redirectUri);
  if (url.pathname !== '/callback') {
    res.writeHead(302, { Location: authUrl }).end();
    return;
  }
  const code = url.searchParams.get('code');
  if (!code) {
    res.end(`Authorisation refused: ${url.searchParams.get('error') ?? 'no code'}`);
    return;
  }
  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ code, client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri, grant_type: 'authorization_code' }),
  });
  const data = await tokenRes.json();
  if (!data.refresh_token) {
    res.end('No refresh token returned — see the terminal.');
    console.error('Google answered:', data);
  } else {
    res.end('Done — you can close this tab and go back to the terminal.');
    console.log('\nAdd this line to .env.local:\n');
    console.log(`GOOGLE_REFRESH_TOKEN=${data.refresh_token}\n`);
  }
  server.close();
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Open this address and sign in with the company's Google account:\n\n  http://127.0.0.1:${PORT}\n`);
});
