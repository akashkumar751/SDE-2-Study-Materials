import type { Topic } from '@/types/content';

export const linux: Topic = {
  slug: 'linux',
  title: 'Linux',
  category: 'devops-cloud',
  subcategory: 'DevOps & Cloud',
  difficulty: 'intermediate',
  estimatedReadMinutes: 18,
  tags: ['linux', 'sysadmin', 'processes', 'debugging'],
  companies: ['Amazon', 'Flipkart', 'PhonePe', 'Uber'],
  frequentlyAsked: true,

  overview: `Every production Java service ultimately runs on Linux, and being able to actually diagnose a
running system — not just deploy to it — is what separates engineers who can only work in their IDE from
engineers trusted to be on-call. Interview questions here are almost always scenario-based: "the service is
slow/using too much memory/not responding — what commands do you run?"`,

  theory: `**Processes and signals**: Every running program is a process with a PID; signals are the
mechanism for controlling process behavior — SIGTERM (request graceful shutdown, catchable), SIGKILL (force
kill immediately, not catchable, no cleanup possible), SIGHUP (often used to trigger config reload).
Understanding that SIGTERM gives an application a chance to clean up (close connections, flush buffers) is
why it's the standard signal orchestrators send before escalating to SIGKILL after a grace period.

**File descriptors and the "everything is a file" model**: Open files, network sockets, and pipes are all
represented as file descriptors. Running out of available file descriptors (a common production issue for
services with many concurrent connections) manifests as "too many open files" errors — diagnosed via
lsof or /proc/<pid>/fd, fixed by raising the ulimit or fixing a connection/file-handle leak.

**Memory**: free -h shows total/used/available memory; critically, Linux aggressively uses "free" memory
for disk cache (shown separately from truly free memory), which is reclaimed instantly under pressure — so
low "free" memory alone isn't necessarily a problem; "available" memory is the more meaningful number.
top/htop show per-process memory (RSS = actual physical memory used).

**CPU and load average**: Load average (1/5/15 minute averages) represents the average number of
processes wanting CPU time (running or waiting), not literally "percent CPU busy" — a load average of 4 on
a 4-core machine means the CPU is fully utilized with no queueing; the same 4 on a 1-core machine means
severe contention. top shows per-process CPU%, and mpstat/vmstat break down system-wide CPU usage
(user, system, iowait).

**Disk I/O and iowait**: High iowait in CPU stats means processes are blocked waiting on disk I/O, not
actually consuming CPU — a common root cause of "the server feels slow but CPU usage looks low," diagnosed
with iostat to see per-device I/O utilization and queue depth.

**Networking basics**: netstat/ss show active connections and listening ports — useful for confirming
a service is actually listening where expected, or diagnosing a connection pile-up (many connections in a
particular TCP state like TIME_WAIT or CLOSE_WAIT, which can indicate a connection-handling bug).`,

  diagram: `flowchart TB
    Symptom["Service acting slow"] --> Check1{"top / htop:\\nhigh CPU or iowait?"}
    Check1 -->|"High iowait"| Disk["iostat: check disk I/O bottleneck"]
    Check1 -->|"High CPU"| Profile["Profile the process\\n(async-profiler / JFR for JVM)"]
    Check1 -->|"Neither"| Check2{"free -h:\\nlow available memory?"}
    Check2 -->|Yes| Memory["Check for leaks / undersized heap\\n(see jvm-internals)"]
    Check2 -->|No| Network["ss/netstat: check connection states\\n(TIME_WAIT/CLOSE_WAIT pileup)"]`,

  examples: [
    {
      title: 'Diagnosing a "too many open files" error',
      language: 'bash',
      code: `# Check the process's current open file descriptor count vs its limit
ls /proc/<pid>/fd | wc -l
cat /proc/<pid>/limits | grep "open files"

# See exactly what's open (sockets, files) — a growing count over time indicates a leak
lsof -p <pid>

# Raise the limit if it's genuinely undersized (not masking a real leak)
ulimit -n 65536`,
    },
    {
      title: 'Distinguishing CPU-bound from I/O-bound slowness',
      language: 'bash',
      code: `# vmstat: "us" (user CPU), "sy" (system CPU), "wa" (iowait) columns tell the story
vmstat 1 5
# High "wa" -> disk-bound, not CPU-bound -> investigate with iostat, not a CPU profiler

iostat -x 1 5
# High %util or long await times on a device -> that disk is the bottleneck`,
    },
  ],

  productionExample: `A service reporting intermittent slowness under load was diagnosed via vmstat
showing high "wa" (iowait) rather than high user/system CPU — pointing away from a CPU/code problem toward
disk contention. iostat confirmed one EBS volume at high utilization, and the fix was moving a
write-heavy log/temp-file path to a separate, faster volume rather than trying to "optimize" application
code that wasn't actually the bottleneck.`,

  commonMistakes: [
    'Assuming low "free" memory means a problem, without checking "available" memory (Linux uses free memory for disk cache, reclaimed instantly under pressure).',
    'Profiling application code for a performance issue that vmstat/iostat would have revealed as disk I/O-bound, not CPU-bound.',
    'Misreading load average as a CPU percentage instead of relative to core count.',
    'Raising ulimit for file descriptors to mask a genuine connection/file-handle leak instead of finding and fixing the leak.',
    'Using SIGKILL as a default stop signal, skipping the graceful shutdown SIGTERM would have allowed.',
  ],

  bestPractices: [
    'Check vmstat/iostat before assuming a slowness issue is CPU-bound — iowait tells a very different diagnostic story.',
    'Always investigate a rising file descriptor count as a potential leak before just raising the limit.',
    'Interpret load average relative to core count, not as an absolute percentage.',
    'Let SIGTERM propagate and be handled by application code for graceful shutdown; reserve SIGKILL for genuinely unresponsive processes.',
    'Use lsof/ss routinely during incident response to see actual open resources/connections, not just guess.',
  ],

  debugging: `The general triage order for "service is slow": top/htop for a quick CPU/memory overview,
vmstat for the CPU vs iowait breakdown, iostat if iowait is high, free -h (available, not free) for memory
pressure, and ss/netstat for connection-level issues. For a specific stuck process, lsof and /proc/<pid>/
status/fd give the most direct answers.`,

  interviewQuestions: [
    {
      question: 'A service feels slow but top shows low CPU usage. What would you check next?',
      answer: `Low CPU usage with perceived slowness often points to the process being blocked, not
computing — check vmstat for the "wa" (iowait) column: high iowait means processes are waiting on disk I/O
rather than consuming CPU. If iowait is high, iostat -x breaks down per-device utilization and average wait
time to identify the actual bottleneck device. If iowait is low too, I\'d check for lock contention/thread
blocking (a thread dump for a JVM process) or network-level issues (ss/netstat for connection state
pileups like CLOSE_WAIT) rather than assuming it\'s a pure CPU/compute problem.`,
      followUps: ['What\'s the difference between load average being high due to CPU contention vs I/O wait?'],
      companyTags: ['Amazon', 'Uber', 'Flipkart'],
      difficulty: 'medium',
    },
    {
      question: 'What is the difference between SIGTERM and SIGKILL, and why does it matter for how you stop a production service?',
      answer: `SIGTERM is a request for graceful termination — the process can catch it and run cleanup
logic (finish in-flight requests, flush buffers, close connections) before exiting. SIGKILL forcibly and
immediately terminates the process at the kernel level; it cannot be caught or handled, so no cleanup runs
at all. This is why orchestrators (Docker, Kubernetes) send SIGTERM first and only escalate to SIGKILL
after a grace period — giving well-behaved application code a chance to shut down cleanly, and only forcing
termination if it doesn\'t exit in time.`,
      companyTags: ['Amazon', 'Flipkart'],
      difficulty: 'easy',
    },
  ],

  cheatSheet: `- top/htop: quick CPU/memory overview. vmstat: CPU us/sy/wa breakdown. iostat: per-device I/O detail.
- free -h: check "available," not "free" — Linux uses spare memory for disk cache.
- lsof/ss: see open files/connections — key for FD leaks and connection pileups.
- Load average is relative to core count, not an absolute percentage.
- SIGTERM (graceful, catchable) before SIGKILL (forced, not catchable) — standard orchestrator shutdown sequence.`,

  flashcards: [
    { front: 'What does high "wa" in vmstat indicate?', back: 'High iowait — processes are blocked waiting on disk I/O, not consuming CPU.' },
    { front: 'Why isn\'t low "free" memory necessarily a problem?', back: 'Linux uses spare memory for disk cache, shown separately from "available" memory, and reclaims it instantly under pressure.' },
    { front: 'SIGTERM vs SIGKILL?', back: 'SIGTERM: graceful, catchable, allows cleanup. SIGKILL: immediate, forced, no cleanup possible.' },
  ],

  quiz: [
    {
      question: 'A load average of 8 on a 4-core machine most likely indicates what?',
      options: ['The CPU is mostly idle', 'Significant contention — more processes want CPU time than cores available', 'A memory leak', 'A network issue'],
      correctIndex: 1,
      explanation: 'Load average represents demand for CPU time; a value double the core count indicates processes are queueing for CPU.',
    },
  ],

  revisionSummary: `Diagnose "slow service" systematically: top/htop first, then vmstat for CPU vs
iowait, iostat if disk-bound, free -h (available, not free) for memory. Load average is relative to core
count. SIGTERM enables graceful shutdown; SIGKILL doesn\'t.`,

  relatedTopics: ['production-debugging', 'jvm-internals', 'performance-optimization'],

  externalResources: [
    {
      title: 'Linux Performance',
      url: 'https://www.brendangregg.com/linuxperf.html',
      source: 'Brendan Gregg',
      description: 'The definitive resource for Linux performance tools, curated by a leading expert in the field.',
    },
  ],
};
