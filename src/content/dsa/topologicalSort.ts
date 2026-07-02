import type { Topic } from '@/types/content';

export const topologicalSort: Topic = {
  slug: 'topological-sort',
  title: 'Topological Sort',
  category: 'dsa',
  subcategory: 'DSA',
  difficulty: 'intermediate',
  estimatedReadMinutes: 16,
  tags: ['dsa', 'graphs', 'topological-sort', 'dag'],
  companies: ['Amazon', 'Microsoft', 'Google', 'Uber'],
  frequentlyAsked: true,

  overview: `Topological sort answers "in what order can these dependent tasks be done" — build systems,
package managers, and course-prerequisite scheduling are all real applications of the exact same algorithm
tested in interviews as "course schedule" style problems.`,

  theory: `**Definition**: A topological ordering of a Directed Acyclic Graph (DAG) is a linear ordering of
vertices such that for every directed edge u -> v, u comes before v in the ordering. Only possible on a
DAG — a graph WITH a cycle has no valid topological ordering (which is exactly why "detect a cycle" and
"produce a topological order" are two sides of the same problem).

**Kahn's algorithm (BFS-based)**: Compute in-degree (number of incoming edges) for every node. Start with
all nodes having in-degree 0 (no prerequisites) in a queue. Repeatedly dequeue a node, add it to the
result, and decrement the in-degree of its neighbors — if a neighbor's in-degree drops to 0, enqueue it. If
the result doesn't include all nodes at the end, the graph has a cycle (some nodes never reached in-degree
0, meaning they're stuck in a cycle of mutual dependency).

**DFS-based approach**: Perform DFS, and after fully exploring a node (post-order — all its descendants
processed), push it onto a stack. Once DFS completes for all nodes, popping the stack gives a valid
topological order — this works because a node is only added to the stack after everything it depends on
(reachable from it) has already been added.

**Why cycle detection and topological sort are linked**: If a valid topological order existed for a graph
with a cycle, some node in the cycle would need to come both before and after another node in the same
cycle — a contradiction. This is exactly why Kahn's algorithm doubles as a cycle-detection mechanism: if
you can't process all nodes (some never reach in-degree 0), there must be a cycle.`,

  diagram: `flowchart LR
    A["Setup DB\\n(in-degree 0)"] --> B["Run Migrations"]
    A --> C["Start Cache"]
    B --> D["Start App Server"]
    C --> D
    Note["Valid topological order: A, B, C, D (or A, C, B, D)"]`,

  examples: [
    {
      title: "Kahn's algorithm — course schedule with cycle detection",
      language: 'java',
      code: `boolean canFinish(int numCourses, int[][] prerequisites) {
    List<List<Integer>> graph = new ArrayList<>();
    int[] inDegree = new int[numCourses];
    for (int i = 0; i < numCourses; i++) graph.add(new ArrayList<>());

    for (int[] pre : prerequisites) { // pre = [course, prerequisite]
        graph.get(pre[1]).add(pre[0]);
        inDegree[pre[0]]++;
    }

    Queue<Integer> queue = new LinkedList<>();
    for (int i = 0; i < numCourses; i++) {
        if (inDegree[i] == 0) queue.offer(i);
    }

    int processedCount = 0;
    while (!queue.isEmpty()) {
        int course = queue.poll();
        processedCount++;
        for (int next : graph.get(course)) {
            if (--inDegree[next] == 0) queue.offer(next);
        }
    }

    return processedCount == numCourses; // false means a cycle exists somewhere
}`,
      explanation:
        'If processedCount ends up less than numCourses, some courses never reached in-degree 0 — meaning they\'re part of a circular dependency, which is why this doubles as cycle detection.',
    },
    {
      title: 'DFS-based topological sort with post-order stack',
      language: 'java',
      code: `List<Integer> topSortDfs(int numNodes, List<List<Integer>> graph) {
    boolean[] visited = new boolean[numNodes];
    Deque<Integer> stack = new ArrayDeque<>();

    for (int node = 0; node < numNodes; node++) {
        if (!visited[node]) dfs(node, graph, visited, stack);
    }

    List<Integer> order = new ArrayList<>();
    while (!stack.isEmpty()) order.add(stack.pop()); // popping the stack gives the topological order
    return order;
}

private void dfs(int node, List<List<Integer>> graph, boolean[] visited, Deque<Integer> stack) {
    visited[node] = true;
    for (int neighbor : graph.get(node)) {
        if (!visited[neighbor]) dfs(neighbor, graph, visited, stack);
    }
    stack.push(node); // push AFTER all descendants are fully processed (post-order)
}
// O(V + E) time — same complexity as Kahn's, but doesn't detect cycles on its
// own; a separate cycle check (e.g. tracking recursion-stack membership, see
// graphs-dfs-bfs) is needed if the input isn't already guaranteed to be a DAG.`,
      explanation:
        "Pushing a node only after all its descendants are pushed guarantees every dependency appears later in the stack (earlier when popped) than the node depending on it.",
    },
  ],

  productionExample: `Build systems (Gradle/Maven module dependency resolution) and CI/CD pipeline stage
ordering both use topological sort internally to determine valid execution order from a declared dependency
graph — and both need to detect and reject circular dependencies using exactly this same mechanism.`,

  commonMistakes: [
    'Assuming a topological order always exists without checking for cycles first — it doesn\'t, for any graph with a cycle.',
    'Confusing the direction of edges (dependency vs dependent) when building the graph, inverting the resulting order.',
    'Not verifying processedCount == numCourses (or equivalent) after Kahn\'s algorithm, missing the cycle-detection signal it provides for free.',
  ],

  bestPractices: [
    'Use Kahn\'s algorithm (BFS-based) when you also need cycle detection as part of the same pass.',
    'Use the DFS-based approach when recursion is more natural for the surrounding code structure.',
    'Always verify all nodes were processed (Kahn\'s) as the cycle-detection check, rather than assuming success.',
  ],

  tradeoffs: [
    "Kahn's algorithm (BFS, iterative, naturally gives cycle detection) vs DFS-based (recursive, requires an explicit post-order stack) — both are O(V+E); choose based on which fits the surrounding code better.",
  ],

  interviewQuestions: [
    {
      question: 'Given a list of course prerequisites, determine if it\'s possible to complete all courses. Walk through your approach.',
      answer: `This is exactly a cycle-detection-on-a-directed-graph problem, solvable via Kahn\'s
algorithm: build a graph where an edge points from a prerequisite to the course it unlocks, and compute
each course\'s in-degree (number of prerequisites). Start a queue with all courses having zero prerequisites,
then repeatedly process a course, decrementing the in-degree of courses that depend on it, adding any that
reach zero in-degree to the queue. If, at the end, every course was processed, all prerequisites can be
satisfied in some order (no cycle); if some courses never reach zero in-degree, they\'re stuck in a circular
dependency and it\'s impossible to complete all courses.`,
      followUps: ['How would you modify this to actually RETURN a valid course order, not just a boolean feasibility answer?'],
      companyTags: ['Amazon', 'Google', 'Microsoft'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- Topological sort only exists for a DAG (Directed Acyclic Graph) — a cycle means no valid order.
- Kahn's algorithm: BFS using in-degree counts; if not all nodes get processed, there's a cycle.
- DFS-based: post-order push to a stack; popping the stack gives the topological order.
- Both run in O(V + E).`,

  flashcards: [
    { front: 'What graph property is required for a topological order to exist?', back: 'The graph must be a DAG (Directed Acyclic Graph) — a cycle means no valid topological order exists.' },
    { front: 'How does Kahn\'s algorithm double as cycle detection?', back: 'If not all nodes reach in-degree 0 and get processed, the remaining nodes are stuck in a cycle.' },
  ],

  quiz: [
    {
      question: 'In Kahn\'s algorithm, what does it mean if the number of processed nodes is less than the total number of nodes?',
      options: ['The graph is disconnected but acyclic', 'The graph contains a cycle', 'The algorithm has a bug', 'The graph has no edges'],
      correctIndex: 1,
      explanation: 'Nodes stuck at a non-zero in-degree forever are part of a circular dependency, meaning the graph has a cycle.',
    },
  ],

  revisionSummary: `Topological sort orders a DAG so every edge points forward in the ordering — only
possible without cycles. Kahn's algorithm (BFS + in-degree) both computes the order and detects cycles in
one pass. DFS-based approach uses post-order stack pushing.`,

  relatedTopics: ['graphs-dfs-bfs', 'union-find'],

  externalResources: [
    { title: 'Topological Sort Problems', url: 'https://leetcode.com/tag/topological-sort/', source: 'LeetCode', description: 'Practice set for dependency-ordering and course-schedule-style problems.' },
  ],
};
