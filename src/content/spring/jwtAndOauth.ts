import type { Topic } from '@/types/content';

export const jwtAndOauth: Topic = {
  slug: 'jwt-and-oauth',
  title: 'JWT & OAuth',
  category: 'spring-ecosystem',
  subcategory: 'Spring Ecosystem',
  difficulty: 'advanced',
  estimatedReadMinutes: 20,
  tags: ['jwt', 'oauth', 'oauth2', 'authentication', 'tokens'],
  companies: ['Amazon', 'Razorpay', 'CRED', 'PhonePe'],
  frequentlyAsked: true,

  overview: `JWT and OAuth are two different things that get conflated constantly — JWT is a token
*format*, OAuth is an authorization *protocol* (that happens to often use JWTs as its token format).
Interviewers specifically probe this distinction, plus token security details (why you'd never store a JWT
in localStorage for anything sensitive, why refresh token rotation exists), because these are exactly the
mistakes that lead to real production vulnerabilities.`,

  theory: `**JWT structure**: header.payload.signature, base64url-encoded and dot-separated. The header
declares the signing algorithm; the payload holds claims (issuer, subject, expiry, custom claims like
roles); the signature is computed over header+payload using a secret (HMAC) or private key (RSA/ECDSA) —
it proves the token wasn't tampered with, but the payload itself is NOT encrypted, only signed. Anyone can
base64-decode and read a JWT's claims; never put sensitive data (passwords, secrets) in the payload.

**JWT is a format, not a protocol**: A JWT just carries claims in a verifiable way. It says nothing about
*how* a client obtains the token or *how* authorization decisions get made — that's OAuth's job.

**OAuth 2.0**: An authorization *delegation* protocol — it lets a user grant a third-party application
limited access to their resources on another service, without sharing their password with that
third-party app. Key roles: Resource Owner (the user), Client (the app requesting access), Authorization
Server (issues tokens after the user consents), Resource Server (hosts the protected resource, validates
the token).

**Grant types**: Authorization Code (the standard flow for server-side/mobile apps — redirect to login,
get a short-lived code, exchange it server-side for tokens; the access token never touches the browser
directly), Authorization Code + PKCE (adds a code verifier/challenge, required for public clients like SPAs
and mobile apps that can't safely hold a client secret), Client Credentials (machine-to-machine, no user
involved — a service authenticates as itself). The deprecated Implicit and Resource Owner Password grants
are avoided in modern systems due to security weaknesses.

**OpenID Connect (OIDC)**: A thin identity layer on top of OAuth 2.0 — adds an ID Token (a JWT specifically
describing "who logged in") alongside OAuth's access token (which describes "what this token can access").
OAuth alone doesn't standardize authentication/identity; OIDC does.

**Access token vs refresh token**: Access tokens are short-lived (minutes) and sent with every API request.
Refresh tokens are long-lived and used only to obtain a new access token when the old one expires — kept
more securely (e.g. httpOnly cookie, not accessible to JS) since compromising it is far more damaging.
Refresh token *rotation* (issuing a new refresh token on every use and invalidating the old one) lets a
server detect token theft: if a stolen, already-used refresh token gets replayed, the server can see the
reuse and revoke the entire token family.`,

  diagram: `sequenceDiagram
    participant User
    participant Client as Client App
    participant AuthServer as Authorization Server
    participant ResourceServer as Resource Server

    User->>Client: Initiates login
    Client->>AuthServer: Redirect to /authorize (with PKCE challenge)
    AuthServer->>User: Login + consent screen
    User->>AuthServer: Approves
    AuthServer->>Client: Redirect back with authorization code
    Client->>AuthServer: Exchange code + PKCE verifier for tokens
    AuthServer-->>Client: Access token (short-lived) + Refresh token (long-lived)
    Client->>ResourceServer: API request with Access token
    ResourceServer-->>Client: Protected resource`,

  examples: [
    {
      title: 'Decoding (not verifying) a JWT to inspect claims — for debugging only',
      language: 'java',
      code: `// NEVER trust claims from an unverified decode in actual auth logic —
// this is purely for local debugging/inspection.
String[] parts = jwt.split("\\\\.");
String payloadJson = new String(Base64.getUrlDecoder().decode(parts[1]));
System.out.println(payloadJson); // {"sub":"user123","roles":["USER"],"exp":1735689600}

// Real verification MUST check the signature using the known key/secret
// and reject tokens with "alg":"none" or an unexpected algorithm.
Jws<Claims> verified = Jwts.parserBuilder()
    .setSigningKey(secretKey)
    .build()
    .parseClaimsJws(jwt); // throws if signature invalid or token expired`,
      explanation:
        'The payload is only base64-encoded, not encrypted — anyone can read the claims. Security comes entirely from the signature check, which is why signature verification (not just successful parsing) is the only thing that should ever be trusted.',
    },
  ],

  productionExample: `A refresh-token rotation strategy (issuing a new refresh token on every use,
invalidating the previous one, and tracking a token "family") was added to a payments app\'s auth flow
specifically to detect token theft: if an attacker steals a refresh token and uses it after the legitimate
client already rotated past it, the reused/stale token is detected and the entire token family is revoked
immediately, forcing re-authentication — turning a silent, ongoing compromise into a detected, contained
one.`,

  commonMistakes: [
    'Storing a JWT (especially a long-lived one) in localStorage, which is readable by any JavaScript on the page — a single XSS vulnerability leaks every stored token.',
    'Putting sensitive data (passwords, secrets, full PII) in a JWT payload, forgetting it\'s only signed, not encrypted.',
    'Accepting a token with "alg":"none" or trusting the algorithm field the token itself claims, instead of the server enforcing an expected algorithm.',
    'Using long-lived access tokens instead of short-lived access + refresh token rotation, increasing the blast radius of a leaked token.',
    'Confusing OAuth (delegated authorization) with authentication — without OIDC on top, OAuth alone doesn\'t tell you reliably "who" logged in.',
  ],

  bestPractices: [
    'Keep access tokens short-lived (minutes) and use refresh token rotation for renewing them.',
    'Store refresh tokens in httpOnly, secure cookies (inaccessible to JavaScript) rather than localStorage.',
    'Always enforce the expected signing algorithm server-side; never trust the algorithm claimed inside the token.',
    'Use Authorization Code + PKCE for any client that can\'t safely hold a secret (SPAs, mobile apps).',
    'Use OIDC (not raw OAuth) when you need actual user identity/authentication, not just delegated resource access.',
  ],

  tradeoffs: [
    'Short-lived access tokens + refresh rotation (safer, but more moving parts and refresh-flow complexity) vs long-lived access tokens (simpler, but a leaked token stays valid much longer).',
    'JWT stateless validation (no DB lookup per request, scales easily) vs opaque tokens validated against a central store (instantly revocable, but adds a lookup on every request).',
  ],

  security: `Never trust an unverified JWT decode. Enforce algorithm allow-listing server-side. Rotate
signing keys periodically and support graceful key rollover (kid header + multiple valid keys during
transition). Rate-limit token endpoints to blunt credential-stuffing and refresh-token-guessing attacks.`,

  interviewQuestions: [
    {
      question: 'Is a JWT encrypted? What are the security implications of your answer?',
      answer: `No — a standard JWT (JWS, JSON Web Signature) is only signed, not encrypted. The payload
is merely base64url-encoded, which anyone can decode and read; the signature only proves the token hasn\'t
been tampered with and was issued by a party holding the signing key. This means you must never place
sensitive data directly in JWT claims, and any authorization logic must verify the signature (using a
trusted key/algorithm the server controls) rather than trusting whatever the token claims about itself
(like its own "alg" header).`,
      followUps: [
        'How would you actually encrypt a JWT\'s contents if you needed to (JWE)?',
        'What attack does trusting a token\'s self-declared algorithm enable?',
      ],
      companyTags: ['Amazon', 'Razorpay', 'CRED'],
      difficulty: 'medium',
    },
    {
      question: 'Explain OAuth\'s Authorization Code + PKCE flow and why PKCE is needed for public clients.',
      answer: `A public client (SPA, mobile app) can\'t safely store a client secret since its source/binary
is inspectable. Without PKCE, an attacker who intercepts the authorization code (e.g. via a malicious app
registering the same redirect URI) could exchange it for tokens themselves. PKCE has the client generate a
random "code verifier," send its hashed form ("code challenge") when starting the flow, then send the
original verifier when exchanging the code for tokens — the authorization server checks the hash matches,
proving the code exchange is coming from the same client that initiated the flow, without needing a
pre-shared secret.`,
      companyTags: ['Amazon', 'Google', 'PhonePe'],
      difficulty: 'hard',
    },
  ],

  cheatSheet: `- JWT = signed (not encrypted) token format: header.payload.signature. Never trust claims without verifying the signature.
- OAuth 2.0 = delegated authorization protocol; OIDC = identity layer on top (ID Token = who logged in).
- Grant types: Authorization Code (+ PKCE for public clients), Client Credentials (machine-to-machine).
- Access token: short-lived, sent on every request. Refresh token: long-lived, used to mint new access tokens — rotate on use to detect theft.
- Never store sensitive tokens in localStorage; prefer httpOnly secure cookies.`,

  flashcards: [
    { front: 'Is a JWT encrypted?', back: 'No — only signed. The payload is base64-encoded and readable by anyone; security comes from signature verification.' },
    { front: 'What is PKCE for?', back: 'Protects the Authorization Code flow for public clients (SPAs/mobile) that can\'t hold a client secret, via a verifier/challenge pair.' },
    { front: 'OAuth vs OIDC?', back: 'OAuth = delegated authorization (what you can access). OIDC = identity layer on top adding an ID Token (who you are).' },
  ],

  quiz: [
    {
      question: 'What does a JWT signature actually guarantee?',
      options: [
        'The payload is encrypted and unreadable',
        'The token was issued by a party holding the signing key and hasn\'t been tampered with',
        'The token can never expire',
        'The user\'s password is embedded securely',
      ],
      correctIndex: 1,
      explanation: 'The signature proves integrity and origin, not confidentiality — the payload itself is only base64-encoded, not encrypted.',
    },
  ],

  revisionSummary: `JWT is a signed (not encrypted) token format — never put secrets in the payload.
OAuth is delegated authorization; OIDC adds identity on top. Use Authorization Code + PKCE for public
clients, short-lived access tokens, and refresh token rotation to detect theft.`,

  relatedTopics: ['spring-security', 'rest-api-design'],

  externalResources: [
    {
      title: 'RFC 7519: JSON Web Token (JWT)',
      url: 'https://datatracker.ietf.org/doc/html/rfc7519',
      source: 'IETF',
      description: 'The actual JWT specification — worth skimming once to see the claims/structure firsthand.',
    },
    {
      title: 'OAuth 2.0 and OpenID Connect Overview',
      url: 'https://oauth.net/2/',
      source: 'OAuth.net',
      description: 'Community-maintained hub explaining grant types and how OIDC extends OAuth.',
    },
  ],
};
