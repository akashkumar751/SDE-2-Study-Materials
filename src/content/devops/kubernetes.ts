import type { Topic } from '@/types/content';

export const kubernetes: Topic = {
  slug: 'kubernetes',
  title: 'Kubernetes',
  category: 'devops-cloud',
  subcategory: 'DevOps & Cloud',
  difficulty: 'advanced',
  estimatedReadMinutes: 22,
  tags: ['kubernetes', 'k8s', 'orchestration', 'devops'],
  companies: ['Amazon', 'Uber', 'Flipkart', 'PhonePe'],
  frequentlyAsked: true,

  overview: `Kubernetes is the industry-standard container orchestrator, and even engineers who don't
directly write YAML manifests day-to-day are expected to understand its core primitives, since they shape
how a service actually runs, scales, and fails in production. Interviewers test conceptual understanding
(pods vs deployments, how scheduling and self-healing actually work), not kubectl command memorization.`,

  theory: `**Core objects**: A **Pod** is the smallest deployable unit — one or more tightly-coupled
containers sharing network/storage, usually just one application container. A **Deployment** manages a set
of identical Pod replicas, handling rolling updates and rollbacks declaratively (you declare the desired
state; the Deployment controller reconciles actual state toward it). A **Service** provides a stable
network identity (virtual IP + DNS name) in front of a changing set of Pod IPs (Pods are ephemeral — they
get recreated with new IPs constantly). An **Ingress** routes external HTTP(S) traffic to Services based on
host/path rules, typically the entry point for traffic into the cluster.

**The reconciliation loop (declarative model)**: You declare desired state (e.g. "3 replicas of this Pod
spec running"); the control plane continuously compares actual cluster state against desired state and takes
action to reconcile any difference — if a Pod crashes, the Deployment controller notices the actual replica
count dropped below desired and schedules a replacement. This self-healing behavior is central to why
Kubernetes reduces manual ops toil compared to manually-managed VMs.

**Scheduling**: The scheduler assigns Pods to nodes based on resource requests/limits (CPU/memory a Pod
needs vs what's available on candidate nodes), affinity/anti-affinity rules (e.g. spread replicas across
availability zones), and taints/tolerations (nodes can repel Pods unless the Pod explicitly tolerates that
taint — used for dedicating nodes to specific workloads).

**Resource requests vs limits**: A request is what the scheduler guarantees is reserved for the Pod
(used for scheduling decisions); a limit is the hard ceiling the Pod can't exceed (exceeding a memory limit
gets the Pod OOM-killed; exceeding a CPU limit gets it throttled, not killed). Setting requests too low
causes over-packing nodes and resource contention; setting limits too low causes throttling/OOM-kills under
legitimate load spikes.

**Liveness vs readiness probes**: A liveness probe answers "is this container stuck and needs a restart" —
failing it causes Kubernetes to kill and restart the container. A readiness probe answers "can this
container currently serve traffic" — failing it removes the Pod from Service load-balancing (without
restarting it), useful for temporarily pulling a Pod out of rotation during a slow startup or transient
dependency issue without killing it unnecessarily.

**ConfigMaps and Secrets**: Externalize configuration (ConfigMaps) and sensitive values (Secrets — base64
encoded by default, NOT encrypted at rest unless you enable encryption at the etcd level or use an external
secrets manager) from container images, so the same image can run with different configuration per
environment.

**Horizontal Pod Autoscaler (HPA)**: Automatically scales the number of Pod replicas based on observed
metrics (CPU/memory utilization, or custom metrics like request queue depth), letting the Deployment grow
and shrink with real load instead of a fixed replica count.`,

  diagram: `flowchart TB
    Ingress["Ingress\\n(external HTTP routing)"] --> Service["Service\\n(stable VIP + DNS)"]
    Service --> Pod1["Pod (replica 1)"]
    Service --> Pod2["Pod (replica 2)"]
    Service --> Pod3["Pod (replica 3)"]
    Deployment["Deployment Controller"] -.manages/reconciles.-> Pod1
    Deployment -.-> Pod2
    Deployment -.-> Pod3
    HPA["Horizontal Pod Autoscaler"] -.scales replica count.-> Deployment`,

  examples: [
    {
      title: 'Deployment with resource requests/limits and probes',
      language: 'yaml',
      code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: order-service
spec:
  replicas: 3
  template:
    spec:
      containers:
        - name: order-service
          image: order-service:1.4.0
          resources:
            requests:
              cpu: "500m"
              memory: "512Mi"
            limits:
              cpu: "1000m"
              memory: "1Gi"
          readinessProbe:
            httpGet: { path: /health/ready, port: 8080 }
            initialDelaySeconds: 10
          livenessProbe:
            httpGet: { path: /health/live, port: 8080 }
            periodSeconds: 15`,
    },
    {
      title: 'HorizontalPodAutoscaler based on CPU utilization',
      language: 'yaml',
      code: `apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: order-service-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: order-service
  minReplicas: 3
  maxReplicas: 20
  metrics:
    - type: Resource
      resource:
        name: cpu
        target: { type: Utilization, averageUtilization: 70 }`,
    },
  ],

  productionExample: `A service experiencing intermittent OOM-kills during traffic spikes was traced to
memory limits set too conservatively relative to actual peak usage under load — the Pod was legitimately
using more memory during spikes than its limit allowed, getting killed rather than just slowed down.
Profiling actual peak memory usage and adjusting the limit (with headroom) resolved the kills; separately,
adding an HPA scaling on CPU utilization reduced how often any single Pod hit that peak in the first place
by spreading load across more replicas during traffic surges.`,

  commonMistakes: [
    'Confusing liveness and readiness probes — using a liveness probe for "temporarily not ready" conditions causes unnecessary restarts instead of graceful traffic removal.',
    'Setting resource requests too low "to fit more Pods per node," causing contention and unpredictable performance under real load.',
    'Setting memory limits too tight relative to actual peak usage, causing OOM-kills during legitimate load spikes.',
    'Storing sensitive data in a ConfigMap instead of a Secret (or assuming a Secret is encrypted at rest by default without additional configuration).',
    'Not setting a PodDisruptionBudget, allowing a voluntary cluster operation (node drain, upgrade) to take down too many replicas simultaneously.',
  ],

  bestPractices: [
    'Set resource requests based on actual measured typical usage, and limits based on measured peak usage with reasonable headroom.',
    'Use readiness probes to pull a Pod out of rotation gracefully during slow startup or transient issues, reserving liveness probes for genuine stuck/deadlocked states.',
    'Use Secrets (with encryption at rest enabled, or an external secrets manager) for sensitive values, never ConfigMaps.',
    'Configure a PodDisruptionBudget for critical services to limit how many replicas can be down simultaneously during voluntary disruptions.',
    'Use HPA for workloads with variable load instead of a fixed replica count sized for peak (wasteful) or average (insufficient during spikes) load.',
  ],

  tradeoffs: [
    'Higher resource requests (more predictable performance, guaranteed scheduling) vs lower requests (more Pods fit per node, but risk of contention).',
    'Aggressive autoscaling (cost-efficient, handles spikes) vs fixed replica count (simpler, more predictable, but wasteful or insufficient depending on how it\'s sized).',
  ],

  debugging: `kubectl describe pod for scheduling failures and recent events (e.g. "Insufficient
memory," failed probe history). kubectl logs (and --previous for a crashed container's last logs) for
application-level errors. kubectl top pod/node for real-time resource usage vs requests/limits.`,

  interviewQuestions: [
    {
      question: 'Explain the difference between a liveness probe and a readiness probe, and describe a scenario where using the wrong one causes a problem.',
      answer: `A liveness probe determines whether a container is alive/functioning; if it fails,
Kubernetes kills and restarts the container. A readiness probe determines whether a container can currently
handle traffic; if it fails, Kubernetes removes the Pod from the Service's load-balancing rotation WITHOUT
restarting it. A common mistake: using a liveness probe to check a dependency (like a downstream database
connection) that\'s temporarily slow/unavailable — this causes Kubernetes to repeatedly kill and restart a
perfectly healthy application process just because a dependency is briefly struggling, which doesn\'t fix
anything and adds restart churn. That check belongs in a readiness probe instead, so the Pod is simply
pulled from traffic until the dependency recovers, without being killed.`,
      followUps: ['How would you design a startup probe differently from both of these for a slow-starting application?'],
      companyTags: ['Amazon', 'Uber', 'Flipkart'],
      difficulty: 'hard',
    },
    {
      question: 'What happens, step by step, when you kubectl apply a Deployment update with a new image version?',
      answer: `The Deployment controller compares the new desired state (updated Pod template with the
new image) against actual state, and performs a rolling update by default: it creates new Pods with the new
image (respecting maxSurge, how many extra Pods above the desired count it can create temporarily) while
terminating old Pods gradually (respecting maxUnavailable, how many can be down at once), checking each new
Pod\'s readiness probe before routing traffic to it and before proceeding to replace the next old Pod. This
achieves a zero-downtime rollout as long as readiness probes accurately reflect when a Pod can actually
serve traffic, and can be rolled back to the previous ReplicaSet if the new version turns out to be broken.`,
      companyTags: ['Amazon', 'Uber'],
      difficulty: 'hard',
    },
  ],

  cheatSheet: `- Pod: smallest unit. Deployment: manages replica Pods + rolling updates. Service: stable VIP/DNS over changing Pod IPs. Ingress: external HTTP routing.
- Reconciliation loop: declare desired state, control plane continuously reconciles actual state toward it.
- Requests: scheduling guarantee. Limits: hard ceiling (OOM-kill on memory, throttle on CPU).
- Liveness: restart if failed. Readiness: remove from traffic if failed (no restart).
- HPA: autoscale replicas based on CPU/memory/custom metrics.`,

  flashcards: [
    { front: 'Liveness probe vs readiness probe?', back: 'Liveness: failure restarts the container. Readiness: failure removes it from traffic without restarting.' },
    { front: 'What is the Kubernetes reconciliation loop?', back: 'The control plane continuously compares actual cluster state to declared desired state and takes action to close any gap.' },
    { front: 'Resource requests vs limits?', back: 'Requests: what the scheduler reserves for the Pod. Limits: the hard ceiling — exceeding memory limit OOM-kills, exceeding CPU limit throttles.' },
  ],

  quiz: [
    {
      question: 'A Pod\'s dependency (a downstream DB) is temporarily slow. You want Kubernetes to stop routing traffic to it WITHOUT restarting it. Which probe should reflect this check?',
      options: ['Liveness probe', 'Readiness probe', 'Startup probe', 'None — this can\'t be done'],
      correctIndex: 1,
      explanation: 'A failing readiness probe removes the Pod from Service traffic without killing/restarting it, exactly matching this scenario.',
    },
  ],

  revisionSummary: `Kubernetes reconciles declared desired state continuously. Deployments manage
replica Pods behind a stable Service. Set requests/limits from measured usage. Liveness restarts; readiness
removes from traffic without restarting — using the wrong one causes unnecessary churn or stuck traffic.`,

  relatedTopics: ['docker', 'ci-cd', 'aws-essentials', 'scalability'],

  externalResources: [
    {
      title: 'Kubernetes Documentation',
      url: 'https://kubernetes.io/docs/home/',
      source: 'Kubernetes',
      description: 'Official docs — the Concepts section covers Pods, Deployments, and probes in depth.',
    },
    {
      title: 'Configure Liveness, Readiness and Startup Probes',
      url: 'https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/',
      source: 'Kubernetes',
      description: 'Official task guide with worked examples for each probe type.',
    },
  ],
};
