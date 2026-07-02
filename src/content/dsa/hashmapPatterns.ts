import type { Topic } from '@/types/content';

export const hashmapPatterns: Topic = {
  slug: 'hashmap-patterns',
  title: 'HashMap Patterns',
  category: 'dsa',
  subcategory: 'DSA',
  difficulty: 'beginner',
  estimatedReadMinutes: 18,
  tags: ['dsa', 'hashmap', 'two-sum'],
  companies: ['Amazon', 'Microsoft', 'Google', 'Flipkart', 'Uber'],
  frequentlyAsked: true,

  overview: `The HashMap "trade space for time" pattern is the single most common technique for turning an
O(n²) brute-force approach into O(n) — recognizing when a nested loop is really just "have I seen this
value/complement before" is one of the highest-value pattern-recognition skills for coding interviews.`,

  theory: `**The core insight**: Many O(n²) brute-force solutions involve, for each element, scanning the
rest of the array for a matching/complementary value. A HashMap lets you check "has this value been seen"
in O(1), turning that inner scan into a single lookup — the classic O(n²) -> O(n) transformation.

**Common sub-patterns**: Complement lookup (Two Sum: for each number, check if target-number exists in the
map), frequency counting (anagram checks, majority element), grouping by a computed key (group anagrams by
sorted-string key), and index tracking (longest subarray with a given property, using a map from prefix-sum
value to earliest index seen).

**When NOT to reach for a HashMap**: If the problem requires maintaining order or range queries (not just
existence/frequency lookup), a HashMap alone doesn't help — that's when TreeMap, sorted arrays with binary
search, or a different pattern entirely (sliding window, two pointer) becomes appropriate instead.`,

  diagram: `flowchart LR
    Input["nums = [2,7,11,15], target = 9"] --> Loop["For each num, i:"]
    Loop --> Check["complement = target - num\\nIs complement in map?"]
    Check -->|Yes| Found["Return [map.get(complement), i]"]
    Check -->|No| Add["map.put(num, i)"]`,

  examples: [
    {
      title: 'Brute force: nested loop, O(n²)',
      language: 'java',
      code: `int[] twoSumBrute(int[] nums, int target) {
    for (int i = 0; i < nums.length; i++) {
        for (int j = i + 1; j < nums.length; j++) {
            if (nums[i] + nums[j] == target) return new int[]{i, j};
        }
    }
    throw new IllegalArgumentException("No solution");
}`,
      explanation: 'Correct but O(n²) — for every element, rescans the rest of the array looking for its complement.',
    },
    {
      title: 'Optimal: HashMap complement lookup, O(n)',
      language: 'java',
      code: `int[] twoSumOptimal(int[] nums, int target) {
    Map<Integer, Integer> seen = new HashMap<>(); // value -> index
    for (int i = 0; i < nums.length; i++) {
        int complement = target - nums[i];
        if (seen.containsKey(complement)) {
            return new int[]{seen.get(complement), i};
        }
        seen.put(nums[i], i);
    }
    throw new IllegalArgumentException("No solution");
}`,
      explanation:
        'Single pass: for each number, check if its complement was already seen (O(1) lookup) before adding the current number to the map — O(n) time, O(n) space.',
    },
    {
      title: 'Group Anagrams — grouping map pattern',
      language: 'java',
      code: `List<List<String>> groupAnagrams(String[] strs) {
    Map<String, List<String>> groups = new HashMap<>();
    for (String s : strs) {
        char[] chars = s.toCharArray();
        Arrays.sort(chars);
        String key = new String(chars); // sorted string = canonical key for an anagram group
        groups.computeIfAbsent(key, k -> new ArrayList<>()).add(s);
    }
    return new ArrayList<>(groups.values());
}
// O(n * k log k) time (k = avg string length, for sorting each string), O(n * k) space.
// Anagrams share the same sorted form, so it's a natural HashMap key.`,
      explanation:
        'The grouping-map sub-pattern: derive a canonical key per item (here, sorted characters) so all "equivalent" items land in the same bucket.',
    },
  ],

  productionExample: `The same "trade space for time via a lookup structure" instinct applies broadly in
production code — e.g. building an in-memory index (Map<UserId, Account>) once to avoid repeated O(n)
linear scans of a user list on every request, directly analogous to the DSA pattern.`,

  commonMistakes: [
    'Not recognizing an O(n²) nested loop can be reduced with a HashMap when it\'s checking for an existence/complement condition.',
    'Adding the current element to the map BEFORE checking for its complement, which can incorrectly match an element with itself.',
    'Using a HashMap when the problem actually needs sorted/ordered access — reaching for the wrong tool.',
    'Not handling duplicate values in the array correctly when the problem requires distinct indices.',
  ],

  bestPractices: [
    'Check for the complement BEFORE inserting the current element, to avoid self-matching bugs.',
    'Use frequency maps for anagram/majority-element style problems; complement maps for sum-target style problems.',
    'Consider a fixed-size array instead of a HashMap when the key domain is small and known (e.g. lowercase letters, digits).',
  ],

  tradeoffs: [
    'HashMap (O(n) time, O(n) extra space) vs sorting + two pointer (O(n log n) time, O(1) extra space if in-place) — a common trade-off when extra space is constrained.',
  ],

  interviewQuestions: [
    {
      question: 'You have an O(n²) brute-force solution checking pairs of elements for a condition. How do you recognize whether a HashMap can optimize it, and how would you apply it?',
      answer: `If the inner loop is checking "does some specific complementary/matching value exist
elsewhere in the array" — not comparing every pair\'s relative order or an aggregate property — a HashMap
almost always applies. Precompute or build the map incrementally (one pass), and replace the inner O(n)
scan with an O(1) lookup. For Two Sum specifically: iterate once, and for each number check if
target-number is already in the map before adding the current number — this must be checked in that order
to avoid matching a number with itself when target is exactly double that number.`,
      followUps: ['How would you modify this approach if the array could contain duplicate values and you needed ALL pairs summing to the target, not just one?'],
      companyTags: ['Amazon', 'Microsoft', 'Google'],
      difficulty: 'easy',
    },
  ],

  cheatSheet: `- Nested loop checking "does X exist elsewhere" -> HashMap lookup, O(n²) -> O(n).
- Check complement BEFORE inserting current element to avoid self-matching.
- Frequency map: anagrams, majority element. Complement map: sum-target problems. Grouping map: group-by-key.
- Fixed-size array beats HashMap for small, known key domains (letters, digits).`,

  flashcards: [
    { front: 'What problem shape signals "use a HashMap"?', back: 'A nested loop checking whether a complementary/matching value exists elsewhere — HashMap turns the inner O(n) scan into O(1).' },
    { front: 'Why check the complement before inserting the current element in Two Sum?', back: 'To avoid incorrectly matching an element with itself when the target equals double that element\'s value.' },
  ],

  quiz: [
    {
      question: 'What is the time complexity improvement a HashMap typically provides over a nested-loop brute force for existence/complement checks?',
      options: ['O(n²) to O(n log n)', 'O(n²) to O(n)', 'No improvement', 'O(n) to O(1)'],
      correctIndex: 1,
      explanation: 'Replacing an O(n) inner scan with an O(1) HashMap lookup turns O(n²) into O(n) overall.',
    },
  ],

  revisionSummary: `HashMaps trade space for time — turn O(n²) nested-loop existence/complement checks
into O(n). Check complements before inserting to avoid self-matching. Use frequency maps for counting,
grouping maps for group-by-key problems.`,

  relatedTopics: ['arrays-and-strings', 'two-pointer-sliding-window'],

  externalResources: [
    { title: 'Hash Table Problems', url: 'https://leetcode.com/tag/hash-table/', source: 'LeetCode', description: 'Practice set specifically for hash-map-based problems.' },
  ],
};
