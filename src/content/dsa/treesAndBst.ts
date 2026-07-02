import type { Topic } from '@/types/content';

export const treesAndBst: Topic = {
  slug: 'trees-and-bst',
  title: 'Trees & BST',
  category: 'dsa',
  subcategory: 'DSA',
  difficulty: 'intermediate',
  estimatedReadMinutes: 20,
  tags: ['dsa', 'trees', 'bst', 'traversal'],
  companies: ['Amazon', 'Microsoft', 'Google', 'Flipkart'],
  frequentlyAsked: true,

  overview: `Trees are the gateway to recursion-heavy problem solving, and the Binary Search Tree
property specifically is what powers ordered data structures across production systems (database indexes,
in-memory sorted maps). This topic covers traversal patterns and the BST invariant that makes O(log n)
operations possible.`,

  theory: `**Traversal orders**: In-order (left, node, right) visits BST nodes in sorted order — the
single most important BST fact. Pre-order (node, left, right) is useful for copying/serializing a tree.
Post-order (left, right, node) is useful for deletion/cleanup (process children before the node itself).
Level-order (BFS, queue-based) processes nodes level by level.

**BST invariant**: For every node, all values in the left subtree are smaller, all values in the right
subtree are larger. This invariant is what makes search, insert, and delete O(log n) on a BALANCED tree —
but a BST built from already-sorted input degenerates into a linked list (O(n) operations), which is
exactly why self-balancing variants (AVL, Red-Black trees — used internally by TreeMap/TreeSet) exist.

**Recursive thinking for tree problems**: Most tree problems have a natural recursive structure: define
what the function returns for a subtree, then express the answer for the whole tree in terms of the
answers for its left and right subtrees (postorder-style: solve children first, combine at the parent).
Height, diameter, and "is this a valid BST" all follow this shape.

**Common gotchas**: Confusing height (edges/nodes on longest root-to-leaf path — be explicit which
convention a problem uses) with depth. Validating a BST incorrectly by only checking immediate
parent-child relationships instead of the full valid-range constraint inherited from ancestors.`,

  diagram: `flowchart TB
    Root["8"] --> Left["3"]
    Root --> Right["10"]
    Left --> LL["1"]
    Left --> LR["6"]
    Right --> RR["14"]
    Note["In-order traversal: 1, 3, 6, 8, 10, 14 — sorted!"]`,

  examples: [
    {
      title: 'Naive (incorrect) BST validation — only checks immediate parent',
      language: 'java',
      code: `// BUG: only compares a node to its immediate parent, missing violations
// from further up the tree (e.g. a right-subtree node smaller than the root).
boolean isValidBstBuggy(TreeNode node) {
    if (node == null) return true;
    if (node.left != null && node.left.val >= node.val) return false;
    if (node.right != null && node.right.val <= node.val) return false;
    return isValidBstBuggy(node.left) && isValidBstBuggy(node.right);
}`,
      explanation:
        'This misses cases like a node in the right subtree that\'s smaller than the ROOT (not just smaller than its immediate parent) — the BST property must hold against every ancestor, not just the direct parent.',
    },
    {
      title: 'Correct BST validation with a valid-range constraint',
      language: 'java',
      code: `boolean isValidBst(TreeNode node) {
    return isValidBst(node, Long.MIN_VALUE, Long.MAX_VALUE);
}

private boolean isValidBst(TreeNode node, long min, long max) {
    if (node == null) return true;
    if (node.val <= min || node.val >= max) return false;
    return isValidBst(node.left, min, node.val) &&   // left subtree: still bounded above by node.val
           isValidBst(node.right, node.val, max);      // right subtree: still bounded below by node.val
}`,
      explanation:
        'Each recursive call carries the valid range inherited from ALL ancestors, not just the immediate parent — correctly catching violations from anywhere up the tree.',
    },
    {
      title: 'Lowest Common Ancestor of a BST — using the BST property',
      language: 'java',
      code: `TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
    TreeNode current = root;
    while (current != null) {
        if (p.val < current.val && q.val < current.val) {
            current = current.left;  // both targets are smaller — LCA must be in the left subtree
        } else if (p.val > current.val && q.val > current.val) {
            current = current.right; // both targets are larger — LCA must be in the right subtree
        } else {
            return current; // split point (or one equals current) — this IS the LCA
        }
    }
    return null;
}
// O(log n) average (O(h) worst case) — uses the BST ordering instead of a
// generic tree LCA algorithm's O(n) traversal, since ordering tells us which
// side to descend into at every step.`,
      explanation:
        "Descending toward the split point (where p and q fall on different sides, or one equals the current node) is guaranteed to reach the LCA directly, without exploring either subtree fully.",
    },
  ],

  productionExample: `The BST-property insight (in-order traversal yields sorted order) is exactly why
TreeMap/TreeSet in Java (backed by a red-black tree) support efficient sorted iteration, floorKey/
ceilingKey range queries, and O(log n) operations — the same theoretical property tested in interviews
underlies a data structure used constantly in production code.`,

  commonMistakes: [
    'Validating a BST by only checking each node against its immediate parent, missing violations from higher ancestors.',
    'Confusing height and depth conventions (edges vs nodes) without clarifying which is meant.',
    'Building a BST from sorted input without self-balancing, degenerating into an O(n) linked list.',
    'Using the wrong traversal order for the problem (e.g. using pre-order when in-order sorted output is needed).',
  ],

  bestPractices: [
    'For BST validation, pass down a valid (min, max) range through recursion rather than only comparing to the immediate parent.',
    'Use in-order traversal whenever a BST\'s sorted property is relevant to the problem.',
    'Reach for TreeMap/TreeSet (self-balancing) in production code instead of a hand-rolled BST, unless you have a specific reason not to.',
    'Clarify height/depth conventions explicitly at the start of a tree problem.',
  ],

  tradeoffs: [
    'BST (ordered, O(log n) if balanced) vs plain HashMap (O(1) average, no ordering) — choose based on whether sorted iteration/range queries are actually needed.',
    'Self-balancing BST (guaranteed O(log n), more complex implementation) vs plain BST (simpler, but can degenerate to O(n) on adversarial/sorted input).',
  ],

  interviewQuestions: [
    {
      question: 'Write a function to validate whether a binary tree is a valid BST. What is the common bug in a naive solution?',
      answer: `The naive approach checks each node only against its immediate parent (left child < parent
< right child), which misses violations from further up the tree — e.g. a node deep in the right subtree
that\'s smaller than the overall root, even though it\'s correctly larger than its own immediate parent. The
correct approach threads a valid (min, max) range through the recursion: the root starts with an unbounded
range, and each recursive call narrows that range based on which side of the parent it\'s on — a right
child\'s minimum bound becomes its parent\'s value, and a left child\'s maximum bound becomes its parent\'s
value, correctly propagating constraints from every ancestor, not just the immediate one.`,
      followUps: ['How would you validate a BST using in-order traversal instead of range-passing?'],
      companyTags: ['Amazon', 'Microsoft', 'Google'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- In-order traversal of a BST yields sorted order.
- BST validation needs a valid-range constraint propagated from ALL ancestors, not just the immediate parent.
- Balanced BST: O(log n) search/insert/delete. Degenerate (e.g. from sorted input): O(n).
- TreeMap/TreeSet in Java are self-balancing (red-black tree) BSTs used in production.`,

  flashcards: [
    { front: 'Which traversal order yields sorted output for a BST?', back: 'In-order (left, node, right).' },
    { front: 'What\'s the bug in validating a BST by only checking immediate parent-child relationships?', back: 'It misses violations from higher ancestors — need to propagate a valid (min, max) range through the whole recursion.' },
    { front: 'What happens if you build a BST from already-sorted input without balancing?', back: 'It degenerates into a linked list, making operations O(n) instead of O(log n).' },
  ],

  quiz: [
    {
      question: 'Which traversal order visits a BST\'s nodes in sorted order?',
      options: ['Pre-order', 'Post-order', 'In-order', 'Level-order'],
      correctIndex: 2,
      explanation: 'In-order traversal (left, node, right) visits BST nodes in ascending sorted order.',
    },
  ],

  revisionSummary: `In-order traversal yields sorted output for a BST. Validate BSTs with a propagated
valid-range constraint, not just parent comparisons. Unbalanced BSTs can degenerate to O(n) — production
code uses self-balancing variants (TreeMap/TreeSet).`,

  relatedTopics: ['binary-search', 'tries', 'segment-fenwick-tree'],

  externalResources: [
    { title: 'Binary Tree Problems', url: 'https://leetcode.com/tag/binary-tree/', source: 'LeetCode', description: 'Practice set for traversal, construction, and BST validation problems.' },
  ],
};
