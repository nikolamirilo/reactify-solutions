#!/usr/bin/env node
/**
 * One-time setup: gets the Google refresh token the booking calendar uses
 * (see lib/google-calendar.ts). Run it on your own computer:
 *
 *   GOOGLE_CLIENT_ID=... GOOGLE_CLIENT_SECRET=... node scripts/google-calendar-auth.mjs
 *
 * It prints a Google sign-in link. Sign in with the Google account whose
 * calendar should hold the calls, allow access, and the script prints
 * GOOGLE_REFRESH_TOKEN. Put the three values in Vercel's environment
 * variables. Nothing is saved to disk.
 *
 * The OAuth client must be of type "Desktop app", and the OAuth consent
 * screen must be "In production": in "Testing", Google expires the token
 * after 7 days.
 */
import http from "node:http";

const { GOOGLE_CLIENT_ID: clientId, GOOGLE_CLIENT_SECRET: clientSecret } = process.env;
if (!clientId || !clientSecret) {
  console.error("Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET first (Google Cloud > APIs & Services > Credentials).");
  process.exit(1);
}

const SCOPES = [
  "https://www.googleapis.com/auth/calendar.events", // create, move and delete the calls
  "https://www.googleapis.com/auth/calendar.freebusy", // see when you are busy
];

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://127.0.0.1");
  if (url.pathname !== "/callback") {
    res.writeHead(404).end();
    return;
  }
  const code = url.searchParams.get("code");
  if (!code) {
    res.writeHead(400, { "content-type": "text/plain" }).end(`Google said: ${url.searchParams.get("error") ?? "no code"}`);
    console.error("Sign-in was not completed:", url.searchParams.get("error"));
    server.close();
    return;
  }
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });
  const body = await tokenRes.json();
  if (!tokenRes.ok || !body.refresh_token) {
    res.writeHead(500, { "content-type": "text/plain" }).end("No refresh token. See the terminal.");
    console.error("Google did not return a refresh token:", body.error_description ?? body.error ?? body);
    server.close();
    return;
  }
  res.writeHead(200, { "content-type": "text/plain" }).end("Done. You can close this tab and go back to the terminal.");
  console.log("\nAdd these to your environment variables (Vercel > Settings > Environment Variables):\n");
  console.log(`GOOGLE_CLIENT_ID=${clientId}`);
  console.log("GOOGLE_CLIENT_SECRET=(the secret you already have)");
  console.log(`GOOGLE_REFRESH_TOKEN=${body.refresh_token}\n`);
  console.log("Keep the refresh token secret: it can manage your calendar's events.");
  server.close();
});

let redirectUri = "";
server.listen(0, "127.0.0.1", () => {
  redirectUri = `http://127.0.0.1:${server.address().port}/callback`;
  const auth = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  auth.search = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: SCOPES.join(" "),
    access_type: "offline",
    prompt: "consent",
  }).toString();
  console.log("Open this link, sign in and allow access:\n");
  console.log(auth.toString(), "\n");
  console.log("Waiting for Google...");
});
