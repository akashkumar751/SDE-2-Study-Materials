import type { Topic } from '@/types/content';

export const designSearchAutocomplete: Topic = {
  slug: 'design-search-autocomplete',
  title: 'Design: Search Autocomplete / Typeahead',
  category: 'system-design',
  subcategory: 'System Design',
  difficulty: 'advanced',
  estimatedReadMinutes: 18,
  tags: ['system-design', 'hld', 'trie', 'search'],
  companies: ['Amazon', 'Google', 'Microsoft', 'Uber'],
  frequentlyAsked: true,

  overview: `Autocomplete is the system-design counterpart to the [[tries]] DSA topic — the trie data
structure is necessary but not sufficient; the actual interview signal is how you serve top-K RANKED
suggestions with sub-100ms latency at scale, and how you keep suggestion rankings fresh without recomputing
everything on every keystroke.`,

  theory: `**Why a plain trie isn't quite enough**: A basic trie (see [[tries]]) answers "what words share this
prefix" but not "what are the TOP-K most popular/relevant completions for this prefix" — naively, you'd need
to enumerate every word under a prefix's subtree and sort by popularity on every request, which is far too
slow for a sub-100ms typeahead response as the user types each character.

**Augmented trie — precompute top-K at each node**: Each trie node stores a precomputed, cached list of its
top-K most popular completions (by search frequency/click-through), not just child pointers. When a
completion's popularity changes, this cached list is updated by walking UP from that word's leaf node to the
root, potentially updating the top-K list at every ancestor node along the way — this walk is only
O(word length), not O(all words under that subtree), keeping updates cheap even though reads become O(1)-ish.

**Data freshness — why NOT update on every single search**: If every individual search event immediately
triggered a live trie update, write load would be extreme and (more importantly) short-term noise would
cause suggestion rankings to fluctuate constantly. Production systems instead batch: aggregate search
frequency counts over a time window (e.g. via a stream processing pipeline, see [[message-queues]]), and
periodically (e.g. hourly) rebuild or incrementally update the trie's popularity data from the aggregated
counts — trading some staleness for both efficiency and ranking stability.

**Sharding the trie for scale**: A single machine's memory eventually can't hold the entire trie for a huge
vocabulary. Common approaches: shard by first character/prefix range (e.g. trie for "a-m" on one shard,
"n-z" on another) — works well since query traffic per shard correlates loosely with vocabulary size per
shard; or replicate the FULL trie across many read replicas if it fits in memory on each machine (favoring
read throughput/latency over storage efficiency, viable since the read-heavy trie is much smaller than the
full underlying document/query corpus that produced its popularity counts).

**Personalization as a layered addition**: Base suggestions come from the global popularity trie; a
personalization layer (recent searches, location, language) re-ranks or injects a few personalized
candidates on top of the global top-K, rather than maintaining a separate full trie per user (which wouldn't
scale) — personalization is a thin re-ranking step, not a structural change to the core system.`,

  diagram: `flowchart TB
    User["User types 'san'"] --> API["Autocomplete Service"]
    API --> Trie["Augmented Trie\\n(each node caches top-K completions)"]
    Trie -->|"O(1)-ish: cached list\\nat the 's-a-n' node"| Results["['san francisco', 'san diego', ...]"]
    API --> Personalize["Personalization re-ranking\\n(recent searches, location)"]
    Personalize --> Results
    Stream["Search Query Stream"] -->|"batched, e.g. hourly"| Aggregator["Frequency Aggregator"]
    Aggregator -->|"periodic update"| Trie`,

  examples: [
    {
      title: 'Augmented trie node with a cached top-K list, updated by walking to the root',
      language: 'java',
      code: `class TrieNode {
    Map<Character, TrieNode> children = new HashMap<>();
    // Cached, precomputed top-K completions for the prefix ending at this node —
    // this is what makes reads O(1)-ish instead of requiring a subtree scan.
    List<String> topCompletions = new ArrayList<>();
}

class AutocompleteTrie {
    private final TrieNode root = new TrieNode();
    private static final int K = 5;

    // Called by the periodic aggregation job, NOT on every single live search —
    // batching keeps write volume manageable and suggestion rankings stable.
    void updatePopularity(String word, long newFrequency) {
        TrieNode node = root;
        updateTopK(node, word, newFrequency); // update root's cached list too
        for (char c : word.toCharArray()) {
            node = node.children.computeIfAbsent(c, k -> new TrieNode());
            updateTopK(node, word, newFrequency); // walk down, updating each ancestor's cache
        }
    }

    private void updateTopK(TrieNode node, String word, long frequency) {
        node.topCompletions.removeIf(w -> w.equals(word));
        node.topCompletions.add(word);
        node.topCompletions.sort((a, b) -> Long.compare(frequencyOf(b), frequencyOf(a)));
        if (node.topCompletions.size() > K) {
            node.topCompletions.subList(K, node.topCompletions.size()).clear();
        }
    }

    List<String> getSuggestions(String prefix) {
        TrieNode node = root;
        for (char c : prefix.toCharArray()) {
            node = node.children.get(c);
            if (node == null) return List.of(); // no completions exist for this prefix at all
        }
        return node.topCompletions; // O(1) — already precomputed and cached
    }
}
// getSuggestions() is O(prefix length) to descend + O(1) to return the cached
// list — updatePopularity() is O(word length), never a full subtree scan.`,
      explanation:
        'Precomputing and caching topCompletions at every node (not just leaves) is the entire trick: a read for prefix "san" doesn\'t search the "san..." subtree at request time — it just returns whatever list was already computed and cached at that exact node during the last batch update.',
    },
  ],

  productionExample: `The "precompute expensive aggregates, refresh periodically via a batch/stream
pipeline rather than on every write" pattern here is broadly reusable — the same principle applies to any
feature needing fast reads of a ranked/aggregated view over high-frequency underlying events (e.g. trending
topics, "most viewed" product lists), not just autocomplete specifically.`,

  commonMistakes: [
    'Using a plain (non-augmented) trie and scanning/sorting the entire matching subtree on every request instead of precomputing top-K at each node.',
    'Updating trie popularity data synchronously on every single search event instead of batching via periodic aggregation.',
    'Trying to fit a single, unsharded trie for a very large vocabulary into one machine\'s memory.',
    'Building a full separate trie per user for personalization instead of layering a thin re-ranking step on top of a shared global trie.',
    'Not handling the "prefix doesn\'t exist in the trie at all" case, treating it as an error instead of simply returning no suggestions.',
  ],

  bestPractices: [
    'Augment each trie node with a precomputed, cached top-K completions list — never scan a subtree at request time.',
    'Batch popularity updates via a periodic aggregation pipeline rather than updating on every live search.',
    'Shard the trie by prefix range, or replicate the full trie across read replicas, depending on vocabulary size vs read-throughput needs.',
    'Layer personalization as a thin re-ranking step on top of global suggestions, not a per-user trie duplication.',
  ],

  tradeoffs: [
    'Augmented trie with cached top-K per node (O(1)-ish reads, more complex/costly updates) vs plain trie with on-demand subtree scan (simple updates, far too slow for interactive-latency reads at scale).',
    'Batched popularity updates (efficient, some staleness) vs real-time updates on every search (always fresh, but expensive and prone to noisy short-term ranking fluctuation).',
  ],

  interviewQuestions: [
    {
      question: 'How would you design an autocomplete system to return the top 5 most popular suggestions for a prefix in well under 100ms, given billions of historical search queries?',
      answer: `I\'d use a trie augmented with a precomputed, cached top-K completions list stored directly
at EVERY node, not just leaves — this is the key structural decision. A read for a given prefix simply
descends the trie character by character to that prefix\'s node (O(prefix length)) and returns its
already-cached top-K list (O(1)) — no scanning or sorting happens at request time. Popularity data itself
isn\'t updated live on every search event, since that would create excessive write load and noisy,
constantly-fluctuating rankings; instead, search frequency is aggregated over a time window by a separate
stream-processing pipeline, and the trie\'s cached top-K lists are refreshed periodically (e.g. hourly) by
walking from each popular word\'s leaf up to the root, updating the cached list at every ancestor node along
that path — an O(word length) update, not a full subtree recomputation. For a vocabulary too large for one
machine\'s memory, the trie is sharded by prefix range across multiple nodes.`,
      followUps: [
        'How would you add personalization (e.g. recent searches, location) without maintaining a separate trie per user?',
        'How would you handle typo tolerance in the suggestions?',
      ],
      companyTags: ['Amazon', 'Google', 'Microsoft'],
      difficulty: 'hard',
    },
  ],

  cheatSheet: `- Augmented trie: cache top-K completions AT EACH NODE, not just leaves — O(1)-ish reads.
- Update popularity by walking from a word's leaf to the root, updating each ancestor's cached top-K — O(word length).
- Batch popularity updates via periodic aggregation (e.g. hourly), not live on every search.
- Shard by prefix range for very large vocabularies; replicate the full trie for read-throughput scaling if it fits in memory.
- Personalization = thin re-ranking layer on top of the global trie, not a per-user trie.`,

  flashcards: [
    { front: 'Why isn\'t a plain (unaugmented) trie sufficient for a production autocomplete system?', back: 'It can find matching words but not efficiently return the top-K MOST POPULAR ones without scanning/sorting the whole subtree at request time.' },
    { front: 'How does the augmented trie make top-K suggestion reads O(1)-ish?', back: 'Each node caches its own precomputed top-K completions list, refreshed periodically — reads just descend to the node and return the cached list.' },
    { front: 'Why batch popularity updates instead of updating on every live search?', back: 'Live updates on every search create excessive write load and noisy, constantly-fluctuating rankings — batching trades some staleness for efficiency and stability.' },
  ],

  quiz: [
    {
      question: 'What makes reading top-K autocomplete suggestions for a prefix fast (O(1)-ish) in the augmented trie design?',
      options: [
        'The suggestions are computed fresh on every request',
        'Each trie node caches a precomputed top-K completions list, refreshed periodically',
        'Only the root node stores any data',
        'A separate database is queried for every request',
      ],
      correctIndex: 1,
      explanation: 'Precomputing and caching the top-K list at each node means a read just descends to that node and returns the already-computed list — no subtree scan needed.',
    },
  ],

  revisionSummary: `Autocomplete uses a trie augmented with a precomputed top-K completions cache at every
node for fast reads, updated via periodic batch aggregation of search frequency (not live per-search
updates). Shard/replicate the trie for scale; layer personalization as thin re-ranking on top of global
suggestions.`,

  relatedTopics: ['tries', 'message-queues', 'design-distributed-cache'],

  externalResources: [
    { title: 'Trie Problems', url: 'https://leetcode.com/tag/trie/', source: 'LeetCode', description: 'Practice the underlying trie data structure this system-design question builds on.' },
  ],
};
