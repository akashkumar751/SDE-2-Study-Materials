import type { Topic } from '@/types/content';

export const docker: Topic = {
  slug: 'docker',
  title: 'Docker',
  category: 'devops-cloud',
  subcategory: 'DevOps & Cloud',
  difficulty: 'intermediate',
  estimatedReadMinutes: 16,
  tags: ['docker', 'containers', 'devops'],
  companies: ['Amazon', 'Flipkart', 'PhonePe', 'Uber'],
  frequentlyAsked: true,

  overview: `Docker is the baseline packaging/deployment unit for nearly every modern backend service.
Interviewers rarely ask trivia about Dockerfile syntax — they probe whether you understand what a
container actually is (not a lightweight VM) and can reason about image layering, size, and build
efficiency, since those directly affect deployment speed and reliability.`,

  theory: `**Containers vs VMs**: A VM virtualizes hardware and runs a full separate OS kernel per
instance; a container shares the host OS kernel and isolates a process using kernel features (namespaces
for isolation — process IDs, network, mounts; cgroups for resource limits — CPU, memory). This is why
containers start in milliseconds (no OS boot) and have far less overhead than a VM, but also why a
container is NOT a security boundary as strong as a VM — a kernel-level exploit can potentially escape
container isolation in a way it can't escape a VM's hardware virtualization.

**Image layers**: A Docker image is a stack of read-only layers, each corresponding to a Dockerfile
instruction (each RUN/COPY/ADD creates a new layer). Layers are cached and shared across images — if two
images share identical early layers (e.g. the same base image and dependency-install step), Docker reuses
the cached layer instead of rebuilding it. This is why Dockerfile instruction ORDER matters: put frequently
-changing instructions (like COPY-ing application source code) AFTER rarely-changing ones (like installing
dependencies), so code changes don't invalidate the expensive dependency-install layer's cache.

**Multi-stage builds**: Use one stage with full build tooling (compilers, build dependencies) to produce
build artifacts, then copy only those artifacts into a minimal final-stage image (no build tools, smaller
attack surface, much smaller image size) — critical for keeping production images lean and reducing both
deploy time and vulnerability surface.

**Networking**: Containers on the same Docker network can reach each other by container/service name (via
Docker's embedded DNS) rather than hardcoded IPs, which change on every restart. Port mapping (-p
host:container) exposes a container's internal port to the host.

**Volumes**: Container filesystems are ephemeral by default — data written inside a container is lost when
it's removed. Volumes (or bind mounts) persist data outside the container's lifecycle, essential for
anything stateful (databases, uploaded files) run in a container.

**Healthchecks and graceful shutdown**: A container orchestrator (Kubernetes, ECS) needs to know if a
container is actually healthy, not just running — HEALTHCHECK instructions (or orchestrator-level
liveness/readiness probes) let it detect and restart a stuck-but-running process. On shutdown, Docker sends
SIGTERM first (giving the process a chance to finish in-flight work and exit cleanly) before SIGKILL after a
grace period — application code should handle SIGTERM to shut down gracefully instead of being abruptly
killed.`,

  diagram: `flowchart TB
    subgraph Image["Docker Image (layered)"]
        L1["Layer 1: Base OS"]
        L2["Layer 2: Install dependencies\\n(cached if unchanged)"]
        L3["Layer 3: COPY app source\\n(changes most often)"]
    end
    L1 --> L2 --> L3
    L3 --> Container["Running Container\\n(shares host kernel via namespaces/cgroups)"]`,

  examples: [
    {
      title: 'Multi-stage build for a minimal production image',
      language: 'bash',
      code: `# Stage 1: build (has full JDK + Gradle, larger, discarded after build)
FROM gradle:8-jdk21 AS build
WORKDIR /app
COPY . .
RUN gradle build --no-daemon

# Stage 2: run (minimal JRE only, no build tools — smaller + fewer vulnerabilities)
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /app/build/libs/*.jar app.jar
HEALTHCHECK --interval=30s CMD wget -q --spider http://localhost:8080/health || exit 1
ENTRYPOINT ["java", "-jar", "app.jar"]`,
      explanation:
        'The final image only contains the JRE and the built jar — none of the JDK/Gradle build tooling from stage 1 makes it into the production image.',
    },
    {
      title: 'Ordering Dockerfile instructions for cache efficiency',
      language: 'bash',
      code: `# GOOD: dependency install layer only invalidates when dependency files change
COPY package.json package-lock.json ./
RUN npm ci
COPY . .          # app source changes constantly, but this layer alone gets invalidated

# BAD: copying everything first means ANY code change invalidates the npm ci layer too,
# forcing a full dependency reinstall on every single build.
# COPY . .
# RUN npm ci`,
    },
  ],

  productionExample: `A CI pipeline's Docker build time dropped significantly after reordering a
Dockerfile so dependency installation (RUN npm ci / gradle build --dependencies) happened before copying
application source code — previously, every code change (even a one-line fix) invalidated the entire
dependency-install layer's cache, forcing a full reinstall on every build.`,

  commonMistakes: [
    'Copying application source before installing dependencies, invalidating the dependency layer cache on every code change.',
    'Shipping a production image that still contains build tools/compilers from a single-stage build, bloating image size and attack surface.',
    'Not handling SIGTERM in application code, causing abrupt connection drops instead of graceful in-flight request completion during deploys.',
    'Storing stateful data inside a container\'s writable layer instead of a volume, losing it on container restart/removal.',
    'Treating container isolation as equivalent to VM-level security isolation for genuinely untrusted workloads.',
  ],

  bestPractices: [
    'Use multi-stage builds to keep production images minimal.',
    'Order Dockerfile instructions from least-to-most frequently changing to maximize layer cache reuse.',
    'Define HEALTHCHECK (or orchestrator-level probes) so unhealthy-but-running containers get detected and restarted.',
    'Handle SIGTERM gracefully in application code for clean shutdowns during deploys/scaling.',
    'Use volumes for any data that must survive container restarts.',
  ],

  tradeoffs: [
    'Containers (fast startup, lightweight, shared kernel) vs VMs (stronger isolation, slower startup, full OS overhead per instance).',
    'Multi-stage builds (smaller, more secure final image, slightly more complex Dockerfile) vs single-stage (simpler, but bloated production image).',
  ],

  interviewQuestions: [
    {
      question: 'Explain the difference between a container and a virtual machine, including the security implications.',
      answer: `A VM virtualizes hardware and runs its own full OS kernel, giving strong isolation at the
cost of overhead (each VM boots its own kernel, uses more memory/disk). A container shares the host
machine\'s kernel, using kernel namespaces (process, network, mount isolation) and cgroups (resource limits)
to isolate a process — much lighter weight (millisecond startup, minimal overhead) but a weaker isolation
boundary: a kernel vulnerability can potentially be exploited to escape a container's isolation in a way it
generally can't escape a VM's hardware-level virtualization. This is why genuinely untrusted, multi-tenant
workloads often still use VM-level isolation (or gVisor/Firecracker-style microVMs) even when containers are
used for everything else.`,
      followUps: ['What is gVisor/Firecracker, and what problem does it solve relative to plain containers?'],
      companyTags: ['Amazon', 'Uber'],
      difficulty: 'medium',
    },
    {
      question: 'Why does Dockerfile instruction order matter for build performance?',
      answer: `Each instruction creates a cached layer, and Docker reuses a cached layer as long as
nothing that would affect it (the instruction itself, or files it copies) has changed. If you COPY the
entire application source before running the dependency-install step, ANY code change invalidates that copy
layer AND every layer after it, forcing a full dependency reinstall on every build even for a one-line code
change. Ordering rarely-changing steps (base image, dependency installation from a lock file) before
frequently-changing ones (application source) means only the small, fast final layers get rebuilt on a
typical code change.`,
      companyTags: ['Amazon', 'Flipkart', 'PhonePe'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- Containers share the host kernel (namespaces + cgroups); VMs virtualize hardware and run a full separate kernel.
- Layers are cached — order Dockerfile instructions least-to-most frequently changing.
- Multi-stage builds: separate build tooling from the minimal final runtime image.
- Volumes persist data beyond a container\'s ephemeral filesystem lifecycle.
- SIGTERM (graceful) then SIGKILL (forced) on container stop — handle SIGTERM in app code.`,

  flashcards: [
    { front: 'Why do containers start so much faster than VMs?', back: 'They share the host OS kernel (no separate OS boot) and use namespaces/cgroups for isolation instead of full hardware virtualization.' },
    { front: 'Why does Dockerfile instruction order affect build speed?', back: 'Layers are cached; putting frequently-changing steps (like copying source) after rarely-changing ones (like dependency install) maximizes cache reuse.' },
    { front: 'What is a multi-stage build for?', back: 'Using a full-tooling build stage to produce artifacts, then copying only those into a minimal final runtime image.' },
  ],

  quiz: [
    {
      question: 'Why should you COPY dependency manifest files and install dependencies BEFORE copying the rest of the application source in a Dockerfile?',
      options: [
        'It\'s required by Docker syntax',
        'It maximizes layer cache reuse since source code changes more often than dependencies',
        'It reduces the final image size',
        'It has no effect on build performance',
      ],
      correctIndex: 1,
      explanation: 'Placing rarely-changing steps earlier means the expensive dependency-install layer stays cached across most code-only changes.',
    },
  ],

  revisionSummary: `Containers share the host kernel (namespaces/cgroups) unlike VMs, which run a full
separate OS. Order Dockerfile instructions to maximize layer cache reuse. Use multi-stage builds for lean
production images, and handle SIGTERM for graceful shutdown.`,

  relatedTopics: ['kubernetes', 'ci-cd', 'aws-essentials'],

  externalResources: [
    {
      title: 'Docker Documentation',
      url: 'https://docs.docker.com/',
      source: 'Docker',
      description: 'Official docs — the "Build" section covers multi-stage builds and layer caching in depth.',
    },
  ],
};
