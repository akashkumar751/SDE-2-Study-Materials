import type { Topic } from '@/types/content';

export const ciCd: Topic = {
  slug: 'ci-cd',
  title: 'CI/CD',
  category: 'devops-cloud',
  subcategory: 'DevOps & Cloud',
  difficulty: 'intermediate',
  estimatedReadMinutes: 16,
  tags: ['ci-cd', 'jenkins', 'github-actions', 'deployment'],
  companies: ['Amazon', 'Flipkart', 'PhonePe', 'Razorpay'],

  overview: `CI/CD is what makes shipping software a routine, low-risk, multiple-times-a-day event instead
of a stressful, manual, once-a-month ritual. Interview questions here focus on deployment strategy
trade-offs and pipeline design judgment, since the tooling itself (Jenkins, GitHub Actions, GitLab CI) is
largely interchangeable in concept.`,

  theory: `**Continuous Integration vs Continuous Delivery vs Continuous Deployment**: CI means every
change is automatically built and tested on merge/push, catching integration issues early and continuously
rather than in a big-bang integration phase. Continuous Delivery extends this so every change that passes
CI is automatically prepared for release (but a human still triggers the actual production deploy).
Continuous Deployment goes further — every change that passes all checks deploys to production
automatically, with no manual gate at all.

**Pipeline stages**: Typically build → unit tests → static analysis/linting → integration tests → build
artifact (e.g. Docker image) → deploy to staging → smoke tests → deploy to production. Fast-failing early
(cheap checks like linting before expensive ones like integration tests) keeps feedback loops short.

**Deployment strategies**:
- **Rolling deployment** — gradually replace old instances with new ones; simple, but a bad deploy affects
  an increasing fraction of traffic before being caught.
- **Blue-green deployment** — run two identical environments (blue = current, green = new); switch traffic
  atomically once green is verified healthy, and can roll back instantly by switching back — at the cost of
  needing double the infrastructure during the switch.
- **Canary deployment** — route a small percentage of real traffic to the new version first, monitor key
  metrics, then gradually increase the percentage (or roll back) based on observed health — catches
  regressions with limited blast radius before a full rollout.

**Feature flags**: Decouple deployment from release — code can be deployed to production while a feature
stays disabled (flagged off) until explicitly turned on, letting you deploy more frequently/safely and
enable a feature for a subset of users (gradual rollout, A/B testing) independent of the deploy itself.

**Rollback strategy**: A good pipeline makes rollback as automated and fast as forward deployment —
whether via re-deploying the previous artifact/image tag, or (for blue-green) simply switching traffic back.
The worst production incidents often aren't caused by the bad deploy itself, but by a slow or manual
rollback process extending the incident's duration.

**Secrets management in pipelines**: CI/CD systems need credentials to deploy (cloud provider keys,
registry credentials) — these should live in the CI system's encrypted secrets store, never hardcoded in
pipeline config or committed to the repository, and scoped to only what that pipeline actually needs.`,

  diagram: `flowchart LR
    Commit["Git push/merge"] --> Build["Build"]
    Build --> UnitTest["Unit tests"]
    UnitTest --> Lint["Static analysis"]
    Lint --> IntegTest["Integration tests"]
    IntegTest --> Artifact["Build artifact\\n(Docker image)"]
    Artifact --> Staging["Deploy to staging"]
    Staging --> Smoke["Smoke tests"]
    Smoke --> Canary["Canary: 5% of prod traffic"]
    Canary -->|healthy| FullRollout["Gradual rollout to 100%"]
    Canary -->|unhealthy| Rollback["Automatic rollback"]`,

  examples: [
    {
      title: 'A representative GitHub Actions pipeline',
      language: 'yaml',
      code: `name: CI/CD
on: { push: { branches: [main] } }
jobs:
  build-and-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Build
        run: ./gradlew build -x test
      - name: Unit tests
        run: ./gradlew test
      - name: Build Docker image
        run: docker build -t order-service:\${{ github.sha }} .
      - name: Push to registry
        run: docker push my-registry/order-service:\${{ github.sha }}

  deploy-canary:
    needs: build-and-test
    runs-on: ubuntu-latest
    steps:
      - name: Deploy canary (5% traffic)
        run: ./deploy.sh --image order-service:\${{ github.sha }} --canary-percent 5
      - name: Monitor canary health
        run: ./check-canary-health.sh --timeout 10m
      - name: Promote or rollback
        run: ./promote-or-rollback.sh`,
    },
  ],

  productionExample: `A payments service moved from rolling deployments to canary deployments after a
regression that only manifested under a specific edge case reached 100% of traffic before being noticed —
under a canary strategy, the same bug would have been caught while affecting only 5% of traffic, with an
automated rollback triggered by an elevated error-rate metric on the canary cohort specifically.`,

  commonMistakes: [
    'Running expensive checks (integration tests) before cheap ones (linting), wasting time on slow feedback for issues a fast check would have caught immediately.',
    'Manual, undocumented rollback processes that extend incident duration when something goes wrong.',
    'Hardcoding credentials in pipeline configuration files instead of using the CI system\'s secrets store.',
    'Deploying a risky change directly to 100% of production traffic (plain rolling deploy) instead of a canary/gradual rollout for anything with meaningful blast-radius risk.',
    'Conflating "deployed" with "released" — deploying code that immediately activates a risky feature for all users instead of gating it behind a feature flag.',
  ],

  bestPractices: [
    'Order pipeline stages fast-to-slow (lint before integration tests) to fail fast and cheaply.',
    'Use canary or blue-green deployments for anything with meaningful production risk, not just plain rolling deploys.',
    'Decouple deployment from release using feature flags for risky or user-facing changes.',
    'Automate rollback so it\'s as fast and low-effort as forward deployment.',
    'Store all pipeline secrets in the CI system\'s encrypted secrets store, scoped to least privilege.',
  ],

  tradeoffs: [
    'Rolling deploy (simple, no extra infra) vs blue-green (instant rollback, but double infra during switch) vs canary (limited blast radius, but more complex pipeline and monitoring).',
    'Continuous Deployment (fastest release cadence, no manual gate) vs Continuous Delivery (a human checkpoint before production, slower but an extra safety gate).',
  ],

  interviewQuestions: [
    {
      question: 'Compare rolling, blue-green, and canary deployment strategies. Which would you choose for a payments service, and why?',
      answer: `Rolling deployment gradually replaces old instances with new ones — simple, but a bad
version can reach a growing share of traffic before it\'s caught. Blue-green runs two full environments and
switches traffic atomically once the new one\'s verified healthy, giving instant rollback (switch back) at
the cost of running double infrastructure during the transition. Canary routes a small percentage of real
traffic to the new version first, monitors key health metrics, and only ramps up (or automatically rolls
back) based on what\'s observed — giving the smallest blast radius for catching a regression. For a payments
service, I\'d choose canary specifically because it limits the financial/customer impact of an undetected
regression to a small percentage of real traffic before a human or automated gate stops the rollout.`,
      followUps: ['What metrics would you monitor on the canary cohort to decide whether to promote or roll back?'],
      companyTags: ['Amazon', 'Razorpay', 'PhonePe', 'CRED'],
      difficulty: 'medium',
    },
    {
      question: 'What\'s the difference between Continuous Delivery and Continuous Deployment?',
      answer: `Both require every change to pass through an automated CI pipeline (build, test, package)
successfully. Continuous Delivery stops short of automatically deploying to production — a human explicitly
triggers the final release, even though everything is verified and ready to go at any time. Continuous
Deployment removes that manual gate entirely: any change that passes all automated checks deploys straight
to production with no human approval step. The choice is largely about risk tolerance and how much
confidence the automated test/monitoring suite provides — teams with strong automated safety nets (canary
deploys, robust monitoring, fast rollback) are more comfortable with full Continuous Deployment.`,
      companyTags: ['Amazon', 'Flipkart'],
      difficulty: 'easy',
    },
  ],

  cheatSheet: `- CI: auto build+test on every change. Continuous Delivery: always release-ready, manual deploy trigger. Continuous Deployment: fully automatic to prod.
- Order pipeline stages fast-to-slow: lint -> unit tests -> integration tests -> deploy.
- Rolling (simple) vs blue-green (instant rollback, double infra) vs canary (small blast radius, more complex).
- Feature flags decouple deployment from release.
- Store secrets in the CI system\'s encrypted store, never in pipeline config or the repo.`,

  flashcards: [
    { front: 'Continuous Delivery vs Continuous Deployment?', back: 'Delivery: always release-ready, human triggers the deploy. Deployment: fully automatic, no manual gate.' },
    { front: 'What is a canary deployment?', back: 'Routing a small percentage of real traffic to the new version first, monitoring health, before a full rollout.' },
    { front: 'What do feature flags decouple?', back: 'Deployment (code reaching production) from release (the feature actually being active/visible to users).' },
  ],

  quiz: [
    {
      question: 'Which deployment strategy gives the smallest blast radius for catching a regression before it affects all users?',
      options: ['Rolling deployment', 'Blue-green deployment', 'Canary deployment', 'They are all identical in blast radius'],
      correctIndex: 2,
      explanation: 'Canary deployments route only a small percentage of real traffic to the new version first, limiting the impact of an undetected regression.',
    },
  ],

  revisionSummary: `CI catches integration issues early; Continuous Delivery/Deployment differ in whether
a human gates the final production release. Order pipeline stages fast-to-slow. Prefer canary or blue-green
over plain rolling deploys for risky changes, and decouple deployment from release with feature flags.`,

  relatedTopics: ['git-and-github', 'docker', 'kubernetes'],

  externalResources: [
    {
      title: 'GitHub Actions Documentation',
      url: 'https://docs.github.com/en/actions',
      source: 'GitHub',
      description: 'Official docs for building CI/CD pipelines directly from a repository.',
    },
  ],
};
