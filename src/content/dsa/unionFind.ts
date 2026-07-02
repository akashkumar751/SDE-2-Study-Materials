import type { Topic } from '@/types/content';

export const unionFind: Topic = {
  slug: 'union-find',
  title: 'Union Find',
  category: 'dsa',
  subcategory: 'DSA',
  difficulty: 'intermediate',
  estimatedReadMinutes: 16,
  tags: ['dsa', 'union-find', 'disjoint-set'],
  companies: ['Amazon', 'Google', 'Microsoft', 'Uber'],
  frequentlyAsked: true,

  overview: `Union-Find (Disjoint Set Union) efficiently answers "are these two elements in the same
group" and "merge these two groups" — the standard tool for connectivity/grouping problems, and a
foundational building block for Kruskal's minimum spanning tree algorithm.`,

  theory: `**Core operations**: find(x) — returns the representative ("root") of x's group; union(x, y) —
merges the groups containing x and y. A naive implementation (find walks a parent-pointer chain, union just
reparents one root to another) can degenerate to O(n) per operation in the worst case (a long chain).

**Path compression**: During find(x), make every node on the path point directly to the root, flattening
the tree — future find calls on those nodes become O(1). This alone dramatically improves amortized
performance.

**Union by rank/size**: When merging two groups, attach the smaller/shallower tree under the root of the
larger/deeper one, rather than arbitrarily — this keeps trees shallow, preventing the degenerate long-chain
case.

**Combined complexity**: With BOTH path compression and union by rank/size, the amortized time per
operation is O(α(n)) — the inverse Ackermann function, which grows so slowly it's effectively a constant
(under 5) for any n that could realistically appear in a real dataset. This is considered "practically
O(1)" even though it's not asymptotically constant in the strictest sense.

**Common applications**: Detecting cycles in an undirected graph (union two nodes; if they're already in
the same group before the union, adding this edge creates a cycle), counting connected components, Kruskal's
MST algorithm (process edges in weight order, union endpoints unless already connected), and "accounts
merge" / equivalence-class style problems.`,

  diagram: `flowchart TB
    subgraph Before["Before path compression"]
        D --> C --> B --> A
    end
    subgraph After["After find(D) with path compression"]
        D2["D"] --> A2["A"]
        C2["C"] --> A2
        B2["B"] --> A2
    end`,

  examples: [
    {
      title: 'Union-Find with path compression and union by rank',
      language: 'java',
      code: `class UnionFind {
    private final int[] parent;
    private final int[] rank;

    UnionFind(int n) {
        parent = new int[n];
        rank = new int[n];
        for (int i = 0; i < n; i++) parent[i] = i; // each node starts as its own root
    }

    int find(int x) {
        if (parent[x] != x) {
            parent[x] = find(parent[x]); // path compression: point directly to the root
        }
        return parent[x];
    }

    boolean union(int x, int y) {
        int rootX = find(x), rootY = find(y);
        if (rootX == rootY) return false; // already in the same group -> this edge would form a cycle

        if (rank[rootX] < rank[rootY]) { int tmp = rootX; rootX = rootY; rootY = tmp; }
        parent[rootY] = rootX; // attach smaller-rank tree under the larger
        if (rank[rootX] == rank[rootY]) rank[rootX]++;
        return true;
    }
}`,
      explanation:
        'union() returning false when rootX == rootY is exactly how this structure doubles as cycle detection: if two nodes are already connected before you try to union them via a new edge, that edge would create a cycle.',
    },
    {
      title: 'Number of Provinces — counting connected components',
      language: 'java',
      code: `int findCircleNum(int[][] isConnected) {
    int n = isConnected.length;
    UnionFind uf = new UnionFind(n);

    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            if (isConnected[i][j] == 1) uf.union(i, j);
        }
    }

    Set<Integer> distinctRoots = new HashSet<>();
    for (int i = 0; i < n; i++) distinctRoots.add(uf.find(i));
    return distinctRoots.size(); // one root per connected component
}
// O(n^2 * alpha(n)) — dominated by scanning the adjacency matrix, not by Union-Find itself.`,
      explanation:
        'A classic "count the groups" problem: each union() call merges two directly-connected nodes, and after processing every connection, the number of distinct roots left is exactly the number of connected components.',
    },
  ],

  productionExample: `Union-Find's "detect cycle while building connectivity" property is the core of
Kruskal's minimum spanning tree algorithm, which has direct network-design applications — e.g. connecting a
set of data centers with the minimum total cable cost while avoiding redundant (cycle-forming) connections.`,

  commonMistakes: [
    'Implementing find() without path compression, allowing performance to degrade toward O(n) per call on adversarial input.',
    'Implementing union() without rank/size-based attachment, allowing long chains to form.',
    'Forgetting that union() returning "already connected" is a natural cycle-detection signal, and re-implementing cycle detection separately instead.',
    'Not initializing each node as its own parent at construction time.',
  ],

  bestPractices: [
    'Always implement both path compression and union by rank/size together for near-constant amortized performance.',
    'Use Union-Find for connectivity/grouping/cycle-detection-in-undirected-graph problems instead of a DFS-based approach when incremental unions are involved (e.g. processing edges one at a time, as in Kruskal\'s).',
  ],

  tradeoffs: [
    'Union-Find (near-O(1) amortized per operation, but doesn\'t support "un-union"/splitting groups) vs DFS-based connectivity checking (simpler conceptually, but O(V+E) per full check, not suited to incremental edge-by-edge processing).',
  ],

  interviewQuestions: [
    {
      question: 'Explain path compression and union by rank, and why using both together gives near-constant time operations.',
      answer: `Path compression flattens the tree during find(x): every node visited on the way to the
root gets reparented to point directly at the root, so future find() calls on those nodes are immediate.
Union by rank/size ensures that when merging two groups, the shallower tree is always attached under the
deeper one\'s root, preventing long chains from forming in the first place. Neither technique alone gives
the best guarantee, but combined, the amortized time per operation becomes O(α(n)) — the inverse Ackermann
function, which is so slowly growing (effectively ≤ 5 for any n that could realistically exist) that it\'s
treated as practically constant time, even though it isn\'t asymptotically O(1) in the strictest technical
sense.`,
      followUps: ['How would you use Union-Find to detect whether adding a specific edge to an undirected graph would create a cycle?'],
      companyTags: ['Amazon', 'Google', 'Microsoft'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- find(x): returns the group's root/representative. union(x, y): merges two groups.
- Path compression: flatten the tree during find() for near-O(1) future lookups.
- Union by rank/size: attach the smaller tree under the larger to prevent long chains.
- Combined: O(α(n)) amortized per op — practically constant.
- union() returning "already same root" doubles as cycle detection in undirected graphs.`,

  flashcards: [
    { front: 'What does path compression do?', back: 'Reparents every node on the find() path directly to the root, flattening the tree for future O(1)-ish lookups.' },
    { front: 'How does Union-Find detect a cycle in an undirected graph?', back: 'If union(x, y) finds x and y already share the same root before merging, adding that edge would create a cycle.' },
    { front: 'What is the amortized complexity of Union-Find with both optimizations?', back: 'O(α(n)) — the inverse Ackermann function, practically constant for any realistic n.' },
  ],

  quiz: [
    {
      question: 'What does it mean if union(x, y) finds that x and y already have the same root before merging?',
      options: ['x and y are the same node', 'Adding an edge between x and y would create a cycle', 'The Union-Find structure has a bug', 'x and y have never been used before'],
      correctIndex: 1,
      explanation: 'If x and y are already connected (same root), an additional edge between them forms a cycle rather than connecting new components.',
    },
  ],

  revisionSummary: `Union-Find answers connectivity/grouping queries efficiently. Path compression +
union by rank together give near-O(1) amortized operations. Doubles as cycle detection for undirected
graphs — foundational for Kruskal's MST algorithm.`,

  relatedTopics: ['graphs-dfs-bfs', 'topological-sort'],

  externalResources: [
    { title: 'Union Find Problems', url: 'https://leetcode.com/tag/union-find/', source: 'LeetCode', description: 'Practice set for connectivity and cycle-detection problems.' },
  ],
};
