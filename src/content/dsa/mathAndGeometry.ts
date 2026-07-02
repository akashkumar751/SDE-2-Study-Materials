import type { Topic } from '@/types/content';

export const mathAndGeometry: Topic = {
  slug: 'math-and-geometry',
  title: 'Math & Geometry',
  category: 'dsa',
  subcategory: 'DSA',
  difficulty: 'intermediate',
  estimatedReadMinutes: 16,
  tags: ['dsa', 'math', 'gcd', 'primes'],
  companies: ['Amazon', 'Google', 'Microsoft'],

  overview: `Math and geometry problems in interviews rarely require advanced mathematics — they test
whether you know a handful of standard number-theory building blocks (GCD, primality, modular arithmetic)
that turn a naive brute-force numeric approach into something efficient.`,

  theory: `**GCD (Euclidean algorithm)**: gcd(a, b) = gcd(b, a % b), until b is 0. Computes the greatest
common divisor in O(log(min(a,b))) — vastly faster than checking every number up to min(a,b). LCM(a, b) =
(a * b) / gcd(a, b).

**Primality testing**: Checking divisibility only up to sqrt(n) is sufficient (if n has a factor larger
than sqrt(n), it must also have a corresponding factor smaller than sqrt(n)) — reduces primality check from
O(n) to O(sqrt(n)). For finding ALL primes up to n, the Sieve of Eratosthenes computes them in O(n log log
n), far better than testing each number individually.

**Modular arithmetic**: For problems involving very large numbers (common in combinatorics/counting
problems), results are typically returned modulo a large prime (like 10^9+7) to keep numbers within
standard integer/long range — (a + b) % m, (a * b) % m are computed at each step to prevent overflow,
critically NOT just once at the end (since intermediate results can overflow even if the final answer
wouldn't).

**Overflow awareness**: Multiplying two large ints can overflow a 32-bit int silently (wrapping to an
unexpected value, not throwing an exception in Java) — use long for intermediate products when there's any
risk of exceeding Integer.MAX_VALUE.

**Basic geometry**: Distance between two points, checking if a point lies inside a polygon/rectangle, and
line intersection are the recurring geometry primitives — usually solvable with careful coordinate
arithmetic rather than deep geometric theory.`,

  diagram: `flowchart LR
    GCD["gcd(48, 18)"] --> Step1["gcd(18, 48%18=12)"]
    Step1 --> Step2["gcd(12, 18%12=6)"]
    Step2 --> Step3["gcd(6, 12%6=0)"]
    Step3 --> Result["Result: 6"]`,

  examples: [
    {
      title: 'Euclidean algorithm for GCD, and Sieve of Eratosthenes for finding all primes up to n',
      language: 'java',
      code: `int gcd(int a, int b) {
    return b == 0 ? a : gcd(b, a % b); // O(log(min(a,b)))
}

boolean[] sieveOfEratosthenes(int n) {
    boolean[] isPrime = new boolean[n + 1];
    Arrays.fill(isPrime, true);
    isPrime[0] = isPrime[1] = false;

    for (int i = 2; (long) i * i <= n; i++) { // only need to sieve up to sqrt(n)
        if (isPrime[i]) {
            for (int multiple = i * i; multiple <= n; multiple += i) {
                isPrime[multiple] = false; // mark all multiples of i as composite
            }
        }
    }
    return isPrime; // O(n log log n) total
}`,
    },
    {
      title: 'Modular exponentiation — avoiding overflow at every step',
      language: 'java',
      code: `long modPow(long base, long exp, long mod) {
    long result = 1;
    base %= mod;
    while (exp > 0) {
        if ((exp & 1) == 1) {
            result = (result * base) % mod; // apply mod at EVERY multiplication, not just at the end
        }
        exp >>= 1;
        base = (base * base) % mod;
    }
    return result;
}
// O(log exp) via repeated squaring, instead of O(exp) naive multiplication.`,
      explanation:
        'Applying the modulo at every intermediate multiplication (not just the final result) is essential — without it, intermediate products can overflow long before the final answer is ever computed.',
    },
    {
      title: 'Rotate Image — in-place 90° matrix rotation via transpose + reverse',
      language: 'java',
      code: `void rotate(int[][] matrix) {
    int n = matrix.length;

    for (int r = 0; r < n; r++) { // transpose: matrix[r][c] <-> matrix[c][r]
        for (int c = r + 1; c < n; c++) {
            int tmp = matrix[r][c];
            matrix[r][c] = matrix[c][r];
            matrix[c][r] = tmp;
        }
    }

    for (int[] row : matrix) { // reverse each row
        for (int left = 0, right = n - 1; left < right; left++, right--) {
            int tmp = row[left];
            row[left] = row[right];
            row[right] = tmp;
        }
    }
}
// O(n^2) time, O(1) extra space — the geometric insight (rotate = transpose,
// then reverse each row) avoids allocating a second n x n matrix entirely.`,
      explanation:
        'The key geometric fact: rotating 90° clockwise is exactly equivalent to transposing the matrix (flip across the main diagonal) and then reversing each row — decomposing the rotation into two simpler, well-known operations avoids reasoning about the rotation formula directly.',
    },
  ],

  productionExample: `Modular arithmetic with overflow-safe intermediate steps is directly relevant to
any financial calculation involving compounding or large-scale aggregation (e.g. computing XIRR/compound
returns across large portfolios) — the same discipline of never letting an intermediate product silently
overflow applies whether the context is a LeetCode problem or a real fund-analytics calculation.`,

  commonMistakes: [
    'Checking primality by testing divisibility up to n instead of sqrt(n), doing unnecessary work.',
    'Applying modulo only to the final result instead of at every intermediate step, allowing silent overflow along the way.',
    'Using int instead of long for products that could exceed Integer.MAX_VALUE, causing silent overflow (Java doesn\'t throw on integer overflow).',
    'Re-testing primality for every number individually when a Sieve of Eratosthenes (computing all primes up to n at once) would be far more efficient.',
  ],

  bestPractices: [
    'Test primality only up to sqrt(n).',
    'Use a Sieve of Eratosthenes when you need all primes up to n, not repeated individual primality tests.',
    'Apply modulo at every intermediate arithmetic step in modular arithmetic problems, not just at the end.',
    'Use long (not int) for any product that could plausibly exceed ~2 billion.',
  ],

  tradeoffs: [
    'Sieve of Eratosthenes (O(n log log n) upfront, O(1) lookup after) vs per-number primality testing (O(sqrt(n)) per query, no upfront cost) — sieve wins when many primality queries are needed against the same range.',
  ],

  interviewQuestions: [
    {
      question: 'Why is it sufficient to check divisibility only up to sqrt(n) when testing whether n is prime?',
      answer: `If n has a factor f greater than sqrt(n), then n/f must be a factor smaller than sqrt(n)
(since f * (n/f) = n, and if both factors were greater than sqrt(n), their product would exceed n). So any
composite number is guaranteed to have at least one factor at or below sqrt(n) — meaning if no factor is
found by the time you\'ve checked up to sqrt(n), none exists at all, and n must be prime. This reduces the
primality check from O(n) to O(sqrt(n)).`,
      followUps: ['How would the Sieve of Eratosthenes further improve on this if you needed to check primality for many numbers up to some limit n?'],
      companyTags: ['Amazon', 'Google', 'Microsoft'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- GCD via Euclidean algorithm: O(log(min(a,b))). LCM = (a*b)/gcd(a,b).
- Primality: only check divisibility up to sqrt(n). Sieve of Eratosthenes for all primes up to n: O(n log log n).
- Modular arithmetic: apply mod at EVERY intermediate step, not just the final result.
- Use long, not int, for products that could exceed ~2 billion.`,

  flashcards: [
    { front: 'Why check divisibility only up to sqrt(n) for primality testing?', back: 'Any composite number must have a factor at or below sqrt(n) — if none is found there, n is prime.' },
    { front: 'Why apply modulo at every intermediate step in modular arithmetic, not just the end?', back: 'Intermediate products can overflow long before the final result is computed, even if the true final answer wouldn\'t overflow.' },
  ],

  quiz: [
    {
      question: 'What is the time complexity of the Euclidean algorithm for computing GCD(a, b)?',
      options: ['O(min(a,b))', 'O(log(min(a,b)))', 'O(a*b)', 'O(sqrt(min(a,b)))'],
      correctIndex: 1,
      explanation: 'The Euclidean algorithm reduces the problem size by at least half every two steps, giving logarithmic time complexity.',
    },
  ],

  revisionSummary: `Use the Euclidean algorithm for GCD, sqrt(n) bound for primality testing, and Sieve
of Eratosthenes for finding all primes up to n. Apply modulo at every intermediate step in modular
arithmetic, and use long to avoid silent overflow.`,

  relatedTopics: ['bit-manipulation', 'dynamic-programming'],

  externalResources: [
    { title: 'Math Problems', url: 'https://leetcode.com/tag/math/', source: 'LeetCode', description: 'Practice set for number-theory and geometry-flavored problems.' },
  ],
};
