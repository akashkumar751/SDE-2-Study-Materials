import type { Topic } from '@/types/content';

export const shortestPath: Topic = {
  slug: 'shortest-path',
  title: 'Shortest Path Algorithms',
  category: 'dsa',
  subcategory: 'DSA',
  difficulty: 'advanced',
  estimatedReadMinutes: 20,
  tags: ['dsa', 'graphs', 'dijkstra', 'bellman-ford'],
  companies: ['Amazon', 'Google', 'Uber', 'Microsoft'],
  frequentlyAsked: true,

  overview: `Shortest path algorithms extend BFS's unweighted shortest-path guarantee to weighted graphs
(Dijkstra), and handle graphs with negative weights (Bellman-Ford) — this topic is about knowing which
algorithm each specific graph property calls for, since using the wrong one silently produces wrong answers.`,

  theory: `**Dijkstra's algorithm**: Finds shortest paths from a single source to all other nodes in a
weighted graph with NON-NEGATIVE edge weights. Uses a min-heap (priority queue) keyed by current known
shortest distance — repeatedly extract the closest unvisited node, and "relax" its neighbors' distances
(update if a shorter path through this node is found). O((V+E) log V) with a binary heap.

**Why Dijkstra fails with negative weights**: Dijkstra greedily finalizes a node's shortest distance once
extracted from the heap, assuming no future path could possibly be shorter — but a negative-weight edge
discovered later could still improve that "finalized" distance, violating the algorithm's core greedy
assumption and producing an incorrect result.

**Bellman-Ford algorithm**: Handles negative edge weights correctly (as long as there's no negative
CYCLE, which would make "shortest path" undefined — you could loop the cycle forever, decreasing distance
indefinitely). Relaxes every edge V-1 times (V = number of vertices) — after V-1 rounds, all shortest paths
are guaranteed found (since a shortest path has at most V-1 edges). A bonus V-th round that still finds an
improvement indicates a negative cycle.

**Floyd-Warshall**: Finds shortest paths between ALL pairs of nodes (not just from one source), using
dynamic programming — O(V³), appropriate when you need all-pairs shortest paths and the graph isn't too
large, rather than running Dijkstra from every node individually.

**Choosing the right algorithm**:
- Unweighted graph -> BFS (see [[graphs-dfs-bfs]]).
- Weighted, non-negative -> Dijkstra.
- Weighted, possible negative edges (no negative cycle) -> Bellman-Ford.
- All-pairs shortest paths -> Floyd-Warshall (or Dijkstra from every node, if that's more efficient for a
  sparse graph).`,

  diagram: `flowchart LR
    Start((Source)) -->|"weight 4"| A
    Start -->|"weight 1"| B
    B -->|"weight 2"| A
    Note["Dijkstra finds Start->B->A (cost 3) is\\nshorter than Start->A directly (cost 4)"]`,

  examples: [
    {
      title: "Dijkstra's algorithm with a min-heap",
      language: 'java',
      code: `Map<Integer, Integer> dijkstra(Map<Integer, List<int[]>> graph, int source) { // [neighbor, weight]
    Map<Integer, Integer> dist = new HashMap<>();
    PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> a[1] - b[1]); // [node, distance]
    pq.offer(new int[]{source, 0});

    while (!pq.isEmpty()) {
        int[] current = pq.poll();
        int node = current[0], d = current[1];
        if (dist.containsKey(node) && dist.get(node) <= d) continue; // already finalized, shorter

        dist.put(node, d);
        for (int[] edge : graph.getOrDefault(node, List.of())) {
            int neighbor = edge[0], weight = edge[1];
            int newDist = d + weight;
            if (!dist.containsKey(neighbor) || newDist < dist.get(neighbor)) {
                pq.offer(new int[]{neighbor, newDist}); // relax
            }
        }
    }
    return dist;
}`,
    },
    {
      title: 'Bellman-Ford — handles negative weights, detects negative cycles',
      language: 'java',
      code: `int[] bellmanFord(int[][] edges, int numNodes, int source) { // edges = [u, v, weight]
    int[] dist = new int[numNodes];
    Arrays.fill(dist, Integer.MAX_VALUE);
    dist[source] = 0;

    for (int i = 0; i < numNodes - 1; i++) { // relax all edges V-1 times
        for (int[] edge : edges) {
            int u = edge[0], v = edge[1], w = edge[2];
            if (dist[u] != Integer.MAX_VALUE && dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
            }
        }
    }

    for (int[] edge : edges) { // one more round: any further improvement means a negative cycle
        int u = edge[0], v = edge[1], w = edge[2];
        if (dist[u] != Integer.MAX_VALUE && dist[u] + w < dist[v]) {
            throw new IllegalStateException("Graph contains a negative-weight cycle");
        }
    }
    return dist;
}`,
    },
    {
      title: 'Network Delay Time — Dijkstra applied directly',
      language: 'java',
      code: `int networkDelayTime(int[][] times, int n, int k) {
    Map<Integer, List<int[]>> graph = new HashMap<>();
    for (int[] t : times) {
        graph.computeIfAbsent(t[0], x -> new ArrayList<>()).add(new int[]{t[1], t[2]});
    }

    Map<Integer, Integer> dist = dijkstra(graph, k); // reuse the Dijkstra implementation above
    if (dist.size() != n) return -1; // some node is unreachable from k

    return dist.values().stream().mapToInt(Integer::intValue).max().orElse(-1);
    // the answer is the LONGEST of the shortest paths — the time for the signal
    // to reach the farthest node, since all nodes receive it in parallel.
}`,
      explanation:
        'A direct real-world framing of single-source shortest path: "how long until a signal broadcast from one node reaches every other node" is exactly what Dijkstra computes.',
    },
  ],

  productionExample: `Dijkstra's algorithm is the conceptual basis for real routing systems (network
routing protocols, ride-hailing route calculation) where edge weights represent real costs (distance, time,
latency) — always non-negative in those domains, which is exactly why Dijkstra (not Bellman-Ford) is the
practical default for most real-world shortest-path systems.`,

  commonMistakes: [
    'Using Dijkstra on a graph with negative edge weights, silently producing an incorrect shortest path.',
    'Not detecting negative cycles when using Bellman-Ford, treating an undefined "shortest path" as if it were a valid finite answer.',
    'Using Floyd-Warshall (O(V³)) for single-source shortest path when Dijkstra (O((V+E) log V)) would be far more efficient.',
    'Forgetting to skip a node in Dijkstra\'s priority queue if it was already finalized with a shorter distance (processing stale queue entries).',
  ],

  bestPractices: [
    'Use Dijkstra by default for weighted graphs, confirming all weights are non-negative first.',
    'Use Bellman-Ford specifically when negative weights are possible, and always check for negative cycles.',
    'Use Floyd-Warshall only when you actually need ALL-pairs shortest paths, not single-source.',
    'Skip already-finalized nodes when popped again from Dijkstra\'s priority queue (stale entries from earlier relaxations).',
  ],

  tradeoffs: [
    "Dijkstra (fast, O((V+E) log V), but incorrect with negative weights) vs Bellman-Ford (handles negative weights, but slower, O(V*E)).",
    'Floyd-Warshall (all-pairs, O(V³)) vs running Dijkstra from every source (O(V*(V+E) log V)) — Floyd-Warshall wins for dense graphs, Dijkstra-from-every-node wins for sparse graphs.',
  ],

  interviewQuestions: [
    {
      question: 'Why does Dijkstra\'s algorithm fail on graphs with negative edge weights?',
      answer: `Dijkstra\'s greedy strategy finalizes a node\'s shortest distance as soon as it\'s extracted
from the priority queue (the node with the currently smallest known distance), on the assumption that no
future path could possibly produce a shorter one. With negative weights, this assumption breaks: a later
path involving a negative-weight edge could reduce the total distance below what was already "finalized,"
but Dijkstra has already committed to that node\'s distance and moved on, producing an incorrect result.
Bellman-Ford avoids this by not committing early — it relaxes every edge repeatedly (V-1 times) so any
possible improvement, however it arrives, gets incorporated before the algorithm concludes.`,
      followUps: ['How does Bellman-Ford detect a negative cycle, and why does a negative cycle make "shortest path" undefined?'],
      companyTags: ['Amazon', 'Google', 'Uber'],
      difficulty: 'hard',
    },
  ],

  cheatSheet: `- Unweighted -> BFS. Weighted, non-negative -> Dijkstra, O((V+E) log V).
- Weighted, possible negative edges -> Bellman-Ford, O(V*E), also detects negative cycles.
- All-pairs shortest path -> Floyd-Warshall, O(V³).
- Dijkstra fails with negative weights because it finalizes distances greedily and can't revisit them.`,

  flashcards: [
    { front: 'Why does Dijkstra fail with negative edge weights?', back: 'It greedily finalizes a node\'s distance once extracted from the priority queue, but a later negative-weight edge could still reduce it — an assumption Dijkstra can\'t revisit.' },
    { front: 'How does Bellman-Ford detect a negative cycle?', back: 'If a V-th round of edge relaxation (after the required V-1 rounds) still finds an improvement, a negative cycle exists.' },
    { front: 'When would you use Floyd-Warshall over Dijkstra?', back: 'When you need shortest paths between ALL pairs of nodes, not just from a single source.' },
  ],

  quiz: [
    {
      question: 'A graph has some negative edge weights but no negative cycle. Which algorithm correctly computes shortest paths?',
      options: ['Dijkstra', 'BFS', 'Bellman-Ford', 'None can handle negative weights'],
      correctIndex: 2,
      explanation: 'Bellman-Ford correctly handles negative edge weights (as long as there\'s no negative cycle) by repeatedly relaxing all edges rather than greedily finalizing distances.',
    },
  ],

  revisionSummary: `Dijkstra: fast, but requires non-negative weights. Bellman-Ford: handles negative
weights and detects negative cycles, slower. Floyd-Warshall: all-pairs shortest path, O(V³). Match the
algorithm to the graph's actual weight properties.`,

  relatedTopics: ['graphs-dfs-bfs', 'heaps-priority-queue', 'dynamic-programming'],

  externalResources: [
    { title: "NeetCode Roadmap", url: 'https://neetcode.io/roadmap', source: 'NeetCode', description: 'A structured, free roadmap that sequences graph and shortest-path problems by difficulty.' },
  ],
};
