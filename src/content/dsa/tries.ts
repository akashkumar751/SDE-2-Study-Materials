import type { Topic } from '@/types/content';

export const tries: Topic = {
  slug: 'tries',
  title: 'Tries',
  category: 'dsa',
  subcategory: 'DSA',
  difficulty: 'intermediate',
  estimatedReadMinutes: 16,
  tags: ['dsa', 'trie', 'prefix-tree', 'autocomplete'],
  companies: ['Amazon', 'Google', 'Microsoft', 'Uber'],

  overview: `Tries (prefix trees) are the go-to structure for anything involving string prefixes —
autocomplete, spell-check, and IP routing tables all use this same shape. It's a less commonly memorized
structure than arrays/hashmaps, so recognizing it correctly is a stronger signal in an interview.`,

  theory: `**Structure**: Each node represents a character; a path from the root spells out a prefix.
Each node holds a map/array of children (one per possible next character) and a boolean marking whether a
complete word ends at that node. Shared prefixes across words share the same path in the tree, which is
the core space-saving property.

**Why not just use a HashSet<String>**: A HashSet gives O(1) exact-word lookup, but can't efficiently
answer "does any word start with this prefix" — that requires effectively scanning every stored string.
A trie answers prefix queries in O(L) where L is the prefix length, completely independent of how many
words are stored.

**Complexity**: Insert and search are both O(L) where L is the word/prefix length — critically, this is
independent of the number of words stored in the trie, unlike a HashSet-based prefix scan which is O(n*L)
in the worst case.

**Common applications**: Autocomplete (find all words with a given prefix), spell-checkers (check if a
word or near-variants exist), IP routing (longest-prefix match), and word-search-style problems where you
need to prune a search early if no word starts with the path explored so far.`,

  diagram: `flowchart TB
    Root(("root")) --> C["c"]
    C --> Ca["a"]
    Ca --> Cat["t (word: 'cat')"]
    Ca --> Car["r"]
    Car --> Card["d (word: 'card')"]
    Root --> D["d"]
    D --> Do["o (word: 'do')"]`,

  examples: [
    {
      title: 'Trie implementation with insert, search, and prefix check',
      language: 'java',
      code: `class TrieNode {
    Map<Character, TrieNode> children = new HashMap<>();
    boolean isEndOfWord;
}

class Trie {
    private final TrieNode root = new TrieNode();

    void insert(String word) {
        TrieNode node = root;
        for (char c : word.toCharArray()) {
            node = node.children.computeIfAbsent(c, k -> new TrieNode());
        }
        node.isEndOfWord = true;
    }

    boolean search(String word) { // exact word match
        TrieNode node = traverse(word);
        return node != null && node.isEndOfWord;
    }

    boolean startsWith(String prefix) { // prefix match — a HashSet can't do this efficiently
        return traverse(prefix) != null;
    }

    private TrieNode traverse(String s) {
        TrieNode node = root;
        for (char c : s.toCharArray()) {
            node = node.children.get(c);
            if (node == null) return null;
        }
        return node;
    }
}`,
    },
    {
      title: 'Word Search II — trie-pruned backtracking on a grid',
      language: 'java',
      code: `List<String> findWords(char[][] board, String[] words) {
    Trie trie = new Trie();
    for (String w : words) trie.insert(w);
    List<String> result = new ArrayList<>();

    for (int r = 0; r < board.length; r++) {
        for (int c = 0; c < board[0].length; c++) {
            dfs(board, r, c, trie.root, new StringBuilder(), result);
        }
    }
    return result;
}

private void dfs(char[][] board, int r, int c, TrieNode node, StringBuilder path, List<String> result) {
    if (r < 0 || c < 0 || r >= board.length || c >= board[0].length || board[r][c] == '#') return;

    char ch = board[r][c];
    TrieNode next = node.children.get(ch);
    if (next == null) return; // PRUNE: no word in the trie continues with this prefix — stop immediately

    path.append(ch);
    if (next.isEndOfWord) result.add(path.toString());

    board[r][c] = '#'; // mark visited
    for (int[] dir : new int[][]{{0,1},{0,-1},{1,0},{-1,0}}) {
        dfs(board, r + dir[0], c + dir[1], next, path, result);
    }
    board[r][c] = ch; // backtrack
    path.deleteCharAt(path.length() - 1);
}
// Without the trie, checking each word against every starting cell would be
// O(words * cells * 4^L). The trie lets DFS abandon a branch the moment no
// dictionary word shares that prefix, pruning the vast majority of paths.`,
      explanation:
        'This combines two patterns directly: backtracking (see [[backtracking]]) for the grid exploration, and a trie specifically to prune branches early — checking board cells against a HashSet of words would offer no such pruning.',
    },
  ],

  productionExample: `Search-as-you-type / autocomplete features (suggesting product names, cities,
usernames as a user types) are the most common production use of tries — the O(L) prefix lookup gives
instant suggestions regardless of how many total entries exist in the dataset, which a naive
"filter all entries by startsWith" approach wouldn't scale to nearly as well.`,

  commonMistakes: [
    'Using a HashSet<String> and manually scanning for prefix matches instead of a trie, when prefix queries are the actual requirement.',
    'Forgetting to mark isEndOfWord, causing search() to incorrectly return true for strings that are only a prefix of a stored word, not a complete word themselves.',
    'Not considering memory overhead for very large alphabets or very long strings — tries trade space for prefix-query speed.',
  ],

  bestPractices: [
    'Reach for a trie whenever a problem involves prefix matching, autocomplete, or word-search-with-pruning.',
    'Use an array of fixed size (e.g. 26 for lowercase letters) instead of a HashMap for children when the alphabet is small and known, for better performance.',
    'Mark word boundaries explicitly (isEndOfWord) to distinguish a complete word from a mere prefix.',
  ],

  tradeoffs: [
    'Trie (O(L) prefix queries, more memory for shared-prefix storage) vs HashSet (O(1) exact match, but O(n*L) worst case for prefix queries).',
  ],

  interviewQuestions: [
    {
      question: 'Why would you use a trie instead of a HashSet<String> for an autocomplete feature?',
      answer: `A HashSet gives fast O(1) exact-string lookup, but has no efficient way to answer "which
stored words start with this prefix" — you\'d have to scan every stored string and check startsWith,
O(n*L) in the worst case where n is the number of words and L is their average length. A trie represents
shared prefixes as shared tree paths, so finding all words with a given prefix means simply traversing to
the node representing that prefix (O(L) for the prefix\'s length) and then exploring the subtree from
there — completely independent of how many total words are stored, which is exactly the property
autocomplete needs at scale.`,
      followUps: ['How would you extend a trie to also support returning the top-K most frequently searched completions for a given prefix?'],
      companyTags: ['Amazon', 'Google', 'Uber'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- Trie: each node = one character; path from root = a prefix. Shared prefixes share tree paths.
- Insert/search: O(L), independent of the number of words stored (L = string length).
- HashSet can\'t efficiently answer prefix queries — that\'s the trie\'s specific advantage.
- Mark isEndOfWord to distinguish a complete word from a mere prefix.`,

  flashcards: [
    { front: 'Why can\'t a HashSet efficiently answer "which words start with this prefix"?', back: 'It would require scanning every stored string — O(n*L) — whereas a trie answers this in O(L) via a direct tree traversal.' },
    { front: 'What is the time complexity of trie insert/search?', back: 'O(L) where L is the string length, independent of how many words are stored.' },
  ],

  quiz: [
    {
      question: 'What is the main advantage of a trie over a HashSet<String> for a prefix-matching use case like autocomplete?',
      options: [
        'Tries use less memory in all cases',
        'Tries answer prefix queries in O(L) regardless of the number of stored words, which a HashSet cannot do efficiently',
        'Tries support faster exact-word lookup than HashSets',
        'There is no real advantage',
      ],
      correctIndex: 1,
      explanation: 'A trie\'s shared-prefix tree structure makes prefix queries O(L), independent of dataset size — a HashSet would need to scan entries.',
    },
  ],

  revisionSummary: `Tries answer prefix queries in O(L), independent of dataset size, unlike a HashSet
which would require scanning. Used for autocomplete, spell-check, and prefix-pruned search. Mark word
boundaries explicitly to distinguish complete words from mere prefixes.`,

  relatedTopics: ['hashmap-patterns', 'trees-and-bst', 'backtracking'],

  externalResources: [
    { title: 'Trie Problems', url: 'https://leetcode.com/tag/trie/', source: 'LeetCode', description: 'Practice set for prefix-tree and autocomplete-style problems.' },
  ],
};
