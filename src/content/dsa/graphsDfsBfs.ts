import type { Topic } from '@/types/content';

export const graphsDfsBfs: Topic = {
  slug: 'graphs-dfs-bfs',
  title: 'Graphs: DFS/BFS',
  category: 'dsa',
  subcategory: 'DSA',
  difficulty: 'intermediate',
  estimatedReadMinutes: 20,
  tags: ['dsa', 'graphs', 'dfs', 'bfs'],
  companies: ['Amazon', 'Microsoft', 'Google', 'Uber', 'Flipkart'],
  frequentlyAsked: true,

  overview: `DFS and BFS are the two fundamental graph traversal algorithms, and nearly every advanced
graph topic (topological sort, shortest path, union find) builds on one of these two. Recognizing which one
fits a given problem — and why — is a foundational graph-problem skill.`,

  theory: `**DFS (Depth-First Search)**: Explores as far as possible along each branch before backtracking,
using a stack (explicit or via recursion's call stack). Natural for problems about connectivity, cycle
detection, and exploring all paths/combinations (often paired with backtracking).

**BFS (Breadth-First Search)**: Explores level by level, using an explicit queue. The critical property:
BFS finds the SHORTEST PATH in an unweighted graph, since it visits all nodes at distance 1 before any node
at distance 2, and so on — DFS does NOT guarantee shortest path, since it might dive deep down one branch
before exploring a much shorter alternative.

**Graph representations**: Adjacency list (Map<Node, List<Node>> or array of lists) — space-efficient for
sparse graphs, O(V+E) traversal. Adjacency matrix (2D array) — O(1) edge-existence check, but O(V²) space,
wasteful for sparse graphs.

**Visited tracking**: Essential to avoid infinite loops in graphs with cycles — a visited set/array marks
nodes already processed. Forgetting this is the most common graph-traversal bug, especially on graphs
(unlike trees) where cycles are possible.

**When to choose DFS vs BFS**:
- Shortest path in an unweighted graph -> BFS (guaranteed shortest).
- Detecting a cycle, exploring all paths, connected components -> DFS (simpler with recursion, doesn't need
  a queue).
- Level-order-style problems (e.g. "minimum number of steps") -> BFS.
- Backtracking-style problems (all permutations, all valid paths) -> DFS.`,

  diagram: `flowchart TB
    subgraph BFS["BFS (queue) — explores level by level"]
        BStart["Start"] --> B1["Level 1 nodes"]
        B1 --> B2["Level 2 nodes"]
    end
    subgraph DFS["DFS (stack/recursion) — explores deep first"]
        DStart["Start"] --> D1["Go deep down one branch"]
        D1 --> D2["...before backtracking to try another"]
    end`,

  examples: [
    {
      title: 'BFS for shortest path in an unweighted graph',
      language: 'java',
      code: `int shortestPath(Map<Integer, List<Integer>> graph, int start, int target) {
    Queue<Integer> queue = new LinkedList<>();
    Set<Integer> visited = new HashSet<>();
    Map<Integer, Integer> distance = new HashMap<>();

    queue.offer(start);
    visited.add(start);
    distance.put(start, 0);

    while (!queue.isEmpty()) {
        int node = queue.poll();
        if (node == target) return distance.get(node);

        for (int neighbor : graph.getOrDefault(node, List.of())) {
            if (!visited.contains(neighbor)) {
                visited.add(neighbor); // mark visited when ENQUEUED, not when dequeued
                distance.put(neighbor, distance.get(node) + 1);
                queue.offer(neighbor);
            }
        }
    }
    return -1; // unreachable
}`,
      explanation:
        'Marking visited when enqueuing (not when dequeuing) prevents the same node from being added to the queue multiple times through different paths.',
    },
    {
      title: 'DFS for detecting a cycle in a directed graph',
      language: 'java',
      code: `boolean hasCycle(Map<Integer, List<Integer>> graph, int numNodes) {
    int[] state = new int[numNodes]; // 0 = unvisited, 1 = in current DFS path, 2 = fully processed
    for (int node = 0; node < numNodes; node++) {
        if (state[node] == 0 && dfs(node, graph, state)) return true;
    }
    return false;
}

private boolean dfs(int node, Map<Integer, List<Integer>> graph, int[] state) {
    state[node] = 1; // mark as "in progress" for THIS path
    for (int neighbor : graph.getOrDefault(node, List.of())) {
        if (state[neighbor] == 1) return true; // back edge to a node in the current path = cycle
        if (state[neighbor] == 0 && dfs(neighbor, graph, state)) return true;
    }
    state[node] = 2; // fully processed, safe to revisit via a different path
    return false;
}`,
      explanation:
        'The 3-state (unvisited/in-progress/done) tracking is essential for DIRECTED graphs — a simple visited boolean isn\'t enough, since revisiting a node that\'s fully processed (not currently on the recursion stack) is fine and doesn\'t indicate a cycle.',
    },
    {
      title: 'Number of Islands — DFS flood fill on a grid',
      language: 'java',
      code: `int numIslands(char[][] grid) {
    int count = 0;
    for (int r = 0; r < grid.length; r++) {
        for (int c = 0; c < grid[0].length; c++) {
            if (grid[r][c] == '1') {
                count++;
                sink(grid, r, c); // flood-fill the entire connected landmass so it's never counted again
            }
        }
    }
    return count;
}

private void sink(char[][] grid, int r, int c) {
    if (r < 0 || c < 0 || r >= grid.length || c >= grid[0].length || grid[r][c] != '1') return;
    grid[r][c] = '0'; // mark visited by mutating the grid directly — avoids a separate visited set
    sink(grid, r + 1, c);
    sink(grid, r - 1, c);
    sink(grid, r, c + 1);
    sink(grid, r, c - 1);
}
// O(rows * cols) time — each cell is visited a constant number of times overall.`,
      explanation:
        "Mutating the grid in place ('1' -> '0') acts as the visited set for free — a common space-saving trick when you're allowed to modify the input.",
    },
  ],

  productionExample: `BFS-based shortest-path logic is directly analogous to finding the minimum number
of hops/dependencies between services in a service-dependency graph (e.g. "how many service calls deep is
this request chain") — the same unweighted-shortest-path guarantee BFS provides in the DSA context applies
directly to that production analysis.`,

  commonMistakes: [
    'Using DFS when the problem specifically needs shortest path in an unweighted graph (DFS doesn\'t guarantee it).',
    'Forgetting a visited set entirely, causing infinite loops on graphs with cycles.',
    'Marking a node visited when DEQUEUED instead of when ENQUEUED in BFS, allowing the same node to be added to the queue multiple times.',
    'Using a simple boolean visited array for cycle detection in a DIRECTED graph instead of 3-state tracking (unvisited/in-progress/done).',
  ],

  bestPractices: [
    'Choose BFS specifically when shortest path (in an unweighted graph) or level-order processing is needed.',
    'Choose DFS for connectivity, cycle detection, and exhaustive path/combination exploration.',
    'Always track visited state explicitly for any graph with possible cycles.',
    'Use 3-state tracking (not just boolean visited) for cycle detection in directed graphs specifically.',
  ],

  tradeoffs: [
    'Adjacency list (space-efficient for sparse graphs, O(V+E) traversal) vs adjacency matrix (O(1) edge lookup, O(V²) space) — choose based on graph density and whether edge-existence checks are frequent.',
    'BFS (guarantees shortest path in unweighted graphs, needs a queue) vs DFS (simpler with recursion, no shortest-path guarantee).',
  ],

  interviewQuestions: [
    {
      question: 'Why does BFS guarantee the shortest path in an unweighted graph, but DFS does not?',
      answer: `BFS explores the graph level by level — it visits every node at distance 1 from the start
before visiting any node at distance 2, and so on, using a FIFO queue to enforce this order. This means the
first time BFS reaches any given node, it has done so via the shortest possible path (fewest edges), since
all shorter paths would have been explored first. DFS, by contrast, commits to exploring one branch as
deep as possible before backtracking — it might reach a target node via a long, deep path long before
trying a much shorter alternative path through a different branch, so there\'s no guarantee the first path
DFS finds is the shortest one.`,
      followUps: ['How would you adapt BFS to find shortest path in a WEIGHTED graph? What algorithm would you need instead?'],
      companyTags: ['Amazon', 'Google', 'Microsoft', 'Uber'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- BFS: level-by-level via queue, guarantees shortest path in unweighted graphs.
- DFS: depth-first via stack/recursion, good for connectivity/cycle detection/exhaustive exploration.
- Always track visited to avoid infinite loops on cyclic graphs.
- Directed graph cycle detection needs 3-state tracking (unvisited/in-progress/done), not just boolean visited.
- Mark BFS visited on ENQUEUE, not dequeue, to avoid duplicate queue entries.`,

  flashcards: [
    { front: 'Why does BFS guarantee shortest path in an unweighted graph but DFS doesn\'t?', back: 'BFS explores level by level via a queue, so the first time it reaches a node is always via the fewest edges. DFS commits to deep paths first with no such guarantee.' },
    { front: 'Why use 3-state tracking for cycle detection in a directed graph?', back: 'A simple visited boolean can\'t distinguish "currently on this DFS path" from "fully processed via another path" — only the former indicates a cycle.' },
  ],

  quiz: [
    {
      question: 'Which traversal algorithm guarantees finding the shortest path between two nodes in an unweighted graph?',
      options: ['DFS', 'BFS', 'Both equally', 'Neither guarantees it'],
      correctIndex: 1,
      explanation: 'BFS\'s level-by-level exploration via a queue guarantees the first path found to any node is the shortest in an unweighted graph.',
    },
  ],

  revisionSummary: `BFS guarantees shortest path in unweighted graphs via level-by-level queue-based
exploration. DFS suits connectivity/cycle-detection/exhaustive exploration. Always track visited state, and
use 3-state tracking for directed-graph cycle detection specifically.`,

  relatedTopics: ['topological-sort', 'shortest-path', 'union-find', 'backtracking'],

  externalResources: [
    { title: 'Depth-First Search Problems', url: 'https://leetcode.com/tag/depth-first-search/', source: 'LeetCode', description: 'Practice set for DFS-based graph and grid problems.' },
    { title: 'Breadth-First Search Problems', url: 'https://leetcode.com/tag/breadth-first-search/', source: 'LeetCode', description: 'Practice set for BFS and shortest-path-in-unweighted-graph problems.' },
  ],
};
