import type { Topic } from '@/types/content';

export const springSecurity: Topic = {
  slug: 'spring-security',
  title: 'Spring Security',
  category: 'spring-ecosystem',
  subcategory: 'Spring Ecosystem',
  difficulty: 'advanced',
  estimatedReadMinutes: 22,
  tags: ['spring', 'security', 'authentication', 'authorization', 'filters'],
  companies: ['Amazon', 'Razorpay', 'CRED', 'PhonePe'],
  frequentlyAsked: true,

  overview: `Spring Security is what stands between your API and the internet, and interviewers at
fintech/payments companies especially probe this hard, since a misconfigured security filter chain is a
direct path to a real breach. Understanding the filter chain model — not just which annotations to slap on
a controller — is what shows genuine depth here.`,

  theory: `**The filter chain**: Spring Security intercepts every request through a chain of servlet
filters before it reaches your controller — authentication filters (extract and validate credentials),
authorization filters (check permissions against the authenticated principal), CSRF protection, CORS
handling, and exception translation, all composed and ordered explicitly. Understanding that this is just
an ordered chain of filters (not magic) is what lets you debug "why is my endpoint returning 403" issues.

**Authentication vs Authorization**: Authentication answers "who are you" (validating credentials,
producing an Authentication object holding the principal); Authorization answers "what are you allowed to
do" (checking the authenticated principal's granted authorities/roles against what a resource requires).
Spring Security cleanly separates these as distinct filter stages.

**SecurityContext and SecurityContextHolder**: Once authenticated, the Authentication object is stored in
a SecurityContext, held in a ThreadLocal by SecurityContextHolder for the duration of the request — this is
why security context is available anywhere in your call stack via SecurityContextHolder.getContext(), but
also why you need to explicitly propagate it if you spawn a new thread inside a request (e.g. for async
processing) since ThreadLocal doesn't cross threads automatically.

**Stateless (JWT-based) vs stateful (session-based) auth**: Session-based auth stores authentication state
server-side (in an HTTP session), requiring session affinity or a shared session store for horizontal
scaling. Stateless (typically JWT-based) auth encodes the necessary claims into a signed token the client
presents on every request — no server-side session state needed, which is why it's the default choice for
horizontally-scaled microservices. See [[jwt-and-oauth]] for the full token mechanics.

**Method-level security**: @PreAuthorize/@PostAuthorize with SpEL expressions let you enforce authorization
rules at the method level (e.g. @PreAuthorize("hasRole('ADMIN') or #userId == authentication.principal.id"))
— useful for expressing "you can access your own resource, or an admin can access any" in one line.

**CSRF and CORS**: CSRF protection matters for cookie/session-based auth (a browser will happily send
cookies to your domain from a malicious site); it's typically disabled for stateless JWT APIs where auth is
sent via an Authorization header, not automatically-attached cookies. CORS is a separate, unrelated concern
— controlling which origins a browser will allow to call your API at all.`,

  diagram: `flowchart LR
    Req["Incoming Request"] --> CORS["CORS Filter"]
    CORS --> Auth["Authentication Filter\\n(extract & validate credentials)"]
    Auth --> SC["SecurityContextHolder\\n(ThreadLocal)"]
    SC --> Authz["Authorization Filter\\n(check granted authorities)"]
    Authz -->|allowed| Controller["Your Controller"]
    Authz -->|denied| Reject["403 Forbidden"]
    Auth -->|invalid creds| Reject2["401 Unauthorized"]`,

  examples: [
    {
      title: 'Stateless JWT security filter chain configuration',
      language: 'java',
      code: `@Bean
public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
    return http
        .csrf(csrf -> csrf.disable()) // safe to disable: no cookie-based auth in this API
        .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .authorizeHttpRequests(auth -> auth
            .requestMatchers("/api/public/**").permitAll()
            .requestMatchers("/api/admin/**").hasRole("ADMIN")
            .anyRequest().authenticated()
        )
        .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class)
        .build();
}`,
    },
    {
      title: 'Method-level authorization with SpEL',
      language: 'java',
      code: `@PreAuthorize("hasRole('ADMIN') or #userId == authentication.principal.id")
public Portfolio getPortfolio(String userId) {
    return portfolioRepository.findByUserId(userId);
}
// A regular user can only fetch their own portfolio; an admin can fetch any user's.`,
    },
  ],

  productionExample: `A payments API originally used session-based auth, which required sticky sessions
at the load balancer to work correctly across horizontally-scaled instances — a scaling and failover
liability (losing an instance meant losing every session pinned to it). Migrating to stateless JWT auth
removed the sticky-session requirement entirely: any instance can validate any request's token
independently, since all the necessary claims travel with the request instead of living in server-side
session state.`,

  commonMistakes: [
    'Leaving CSRF protection enabled for a stateless, header-based JWT API where it provides no benefit but adds friction.',
    'Disabling CSRF for a cookie/session-based API without understanding that CSRF specifically targets that auth model.',
    'Forgetting that SecurityContextHolder is backed by a ThreadLocal — spawning a new thread inside a request handler loses the security context unless explicitly propagated.',
    'Confusing 401 (not authenticated) with 403 (authenticated but not authorized) when debugging access issues.',
    'Storing plaintext passwords or using a fast, non-adaptive hash (e.g. plain SHA-256) instead of a purpose-built password hash (BCrypt/Argon2) with proper work factor.',
  ],

  bestPractices: [
    'Use stateless JWT auth for horizontally-scaled microservices to avoid session-affinity requirements.',
    'Use BCrypt or Argon2 for password hashing, never a fast general-purpose hash function.',
    'Apply the principle of least privilege — default-deny (anyRequest().authenticated()) and explicitly allow-list public endpoints, not the reverse.',
    'Use method-level security (@PreAuthorize) for fine-grained, resource-specific authorization that URL patterns alone can\'t express.',
  ],

  tradeoffs: [
    'Stateless (JWT) auth — no server-side session state, scales horizontally with zero coordination, but harder to revoke a single token before expiry — vs stateful (session) auth — trivial to revoke instantly, but requires shared/sticky session state across instances.',
  ],

  security: `Always validate JWT signatures using a properly-secured key/secret (never accept an
unsigned or "none"-algorithm token). Set short-lived access tokens with a refresh-token rotation strategy
rather than long-lived access tokens. Rate-limit authentication endpoints specifically, since they're the
most common target for credential-stuffing attacks.`,

  interviewQuestions: [
    {
      question: 'Walk me through what happens, filter by filter, when a request hits a Spring Security-protected endpoint.',
      answer: `The request first passes through the CORS filter (if configured), then an authentication
filter that extracts credentials (e.g. a Bearer token from the Authorization header) and validates them,
producing an Authentication object stored in the SecurityContext (held in a ThreadLocal via
SecurityContextHolder for the rest of the request). Next, an authorization filter checks whether the
authenticated principal's granted authorities satisfy the access rule configured for that request path
(or method, via @PreAuthorize). If authentication fails, the request is rejected with 401; if authentication
succeeds but authorization fails, it's rejected with 403; otherwise it proceeds to the controller.`,
      followUps: [
        'Why would you get a 403 instead of a 401 for a request with no Authorization header at all?',
        'How would you propagate the SecurityContext into a new thread spawned to do async work for this request?',
      ],
      companyTags: ['Amazon', 'Razorpay', 'CRED'],
      difficulty: 'hard',
    },
    {
      question: 'Why is stateless JWT auth typically preferred over session-based auth for microservices?',
      answer: `Session-based auth requires server-side state (the session store), which either needs
sticky sessions at the load balancer (so a user always hits the instance holding their session) or a
shared/distributed session store — both add operational complexity and a scaling/failover liability.
Stateless JWT auth encodes the necessary claims (user ID, roles, expiry) into a signed token the client
presents on every request; any service instance can independently validate it without any shared state,
making horizontal scaling and instance failover trivial. The trade-off is that revoking a single JWT before
its natural expiry is harder than just deleting a server-side session.`,
      companyTags: ['Amazon', 'Razorpay', 'PhonePe'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- Filter chain: CORS -> Authentication -> SecurityContextHolder (ThreadLocal) -> Authorization -> Controller.
- 401 = not authenticated. 403 = authenticated but not authorized.
- Stateless JWT: no server-side session, scales horizontally, harder to revoke early.
- CSRF matters for cookie/session auth, typically irrelevant/disabled for header-based JWT APIs.
- Method security: @PreAuthorize with SpEL for fine-grained per-resource rules.
- Passwords: BCrypt/Argon2 only, never a fast general-purpose hash.`,

  flashcards: [
    { front: '401 vs 403?', back: '401 = not authenticated at all. 403 = authenticated, but not authorized for this resource.' },
    { front: 'Why disable CSRF for a JWT API?', back: 'CSRF protects against browsers auto-sending cookies; a header-based JWT API doesn\'t rely on cookies, so CSRF provides no benefit there.' },
    { front: 'Why is SecurityContextHolder ThreadLocal-based a gotcha?', back: 'Spawning a new thread inside a request loses the security context unless explicitly propagated — it doesn\'t cross threads automatically.' },
  ],

  quiz: [
    {
      question: 'A request has no Authorization header at all. What status code should a properly configured endpoint return?',
      options: ['200', '401 Unauthorized', '403 Forbidden', '500 Internal Server Error'],
      correctIndex: 1,
      explanation: 'No credentials at all is an authentication failure (401), not an authorization failure (403, which implies the caller was identified but lacks permission).',
    },
  ],

  revisionSummary: `Spring Security is an ordered filter chain: authenticate, store in
SecurityContextHolder (ThreadLocal), then authorize. 401 = not authenticated, 403 = authenticated but
denied. Prefer stateless JWT for horizontally-scaled services; use BCrypt/Argon2 for passwords.`,

  relatedTopics: ['jwt-and-oauth', 'spring-boot-core', 'rest-api-design', 'security'],

  externalResources: [
    {
      title: 'Spring Security Reference',
      url: 'https://docs.spring.io/spring-security/reference/index.html',
      source: 'Spring',
      description: 'Official documentation for the filter chain, authentication, and authorization architecture.',
    },
    {
      title: 'OWASP Top 10',
      url: 'https://owasp.org/www-project-top-ten/',
      source: 'OWASP',
      description: 'The industry-standard list of critical web application security risks.',
    },
  ],
};
