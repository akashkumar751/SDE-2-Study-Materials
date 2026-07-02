import type { Topic } from '@/types/content';

export const intervals: Topic = {
  slug: 'intervals',
  title: 'Intervals',
  category: 'dsa',
  subcategory: 'DSA',
  difficulty: 'intermediate',
  estimatedReadMinutes: 16,
  tags: ['dsa', 'intervals', 'sorting'],
  companies: ['Amazon', 'Microsoft', 'Google', 'Uber', 'PhonePe'],
  frequentlyAsked: true,

  overview: `Interval problems (merge overlapping intervals, insert an interval, meeting rooms) are
extremely common in interviews because they map directly onto real scheduling/booking problems — and
almost all of them start with the same first move: sort by start time.`,

  theory: `**The universal first step**: Almost every interval problem becomes tractable once intervals
are sorted by start time — this turns "do these arbitrary intervals overlap" into a linear scan where you
only ever need to compare each interval against the last one processed, not all previous ones.

**Overlap check**: Two intervals [a, b] and [c, d] overlap if a <= d AND c <= b (accounting for whether
boundaries are inclusive/exclusive per the problem's definition) — this simple check, applied after
sorting, is the core of merge-overlapping-intervals, insert-interval, and meeting-room-style problems.

**Merging overlapping intervals**: After sorting by start time, scan left to right, maintaining a
"current merged interval" — if the next interval's start is within (or touching) the current merged
interval's end, extend the current interval's end; otherwise, the current interval is finalized and a new
one begins.

**Meeting rooms (minimum rooms needed)**: A classic variant solved with a min-heap of end times (or by
separately sorting start and end times) — for each meeting in start-time order, check if the room with the
earliest-ending existing meeting has freed up (its end <= this meeting's start); if so, reuse that room,
otherwise allocate a new one. This is conceptually related to [[greedy]]'s interval-scheduling pattern.

**Interval insertion**: Inserting a new interval into an already-sorted, non-overlapping list requires
finding where it fits, merging with any overlapping existing intervals, and shifting the rest — doable in a
single O(n) pass by categorizing intervals as entirely-before, overlapping, or entirely-after the new one.`,

  diagram: `flowchart LR
    Input["[[1,3],[2,6],[8,10],[15,18]]"] --> Sort["Sort by start (already sorted here)"]
    Sort --> Scan["Scan: [1,3] and [2,6] overlap -> merge to [1,6]"]
    Scan --> Result["Result: [[1,6],[8,10],[15,18]]"]`,

  examples: [
    {
      title: 'Merge overlapping intervals — sort by start, single linear scan',
      language: 'java',
      code: `int[][] merge(int[][] intervals) {
    Arrays.sort(intervals, (a, b) -> a[0] - b[0]); // sort by start time — the universal first step

    List<int[]> merged = new ArrayList<>();
    for (int[] interval : intervals) {
        if (merged.isEmpty() || merged.get(merged.size() - 1)[1] < interval[0]) {
            merged.add(interval); // no overlap with the last merged interval — start a new one
        } else {
            merged.get(merged.size() - 1)[1] =
                Math.max(merged.get(merged.size() - 1)[1], interval[1]); // extend the current merge
        }
    }
    return merged.toArray(new int[0][]);
}`,
    },
    {
      title: 'Minimum meeting rooms required — min-heap of end times',
      language: 'java',
      code: `int minMeetingRooms(int[][] intervals) {
    Arrays.sort(intervals, (a, b) -> a[0] - b[0]); // sort by start time
    PriorityQueue<Integer> endTimes = new PriorityQueue<>(); // min-heap: earliest-ending active meeting

    for (int[] interval : intervals) {
        if (!endTimes.isEmpty() && endTimes.peek() <= interval[0]) {
            endTimes.poll(); // the earliest-ending room has freed up — reuse it
        }
        endTimes.offer(interval[1]);
    }
    return endTimes.size(); // number of rooms still "in use" = rooms needed
}`,
      explanation:
        'The heap always exposes the room that will free up soonest — checking it against the current meeting\'s start time is enough to decide reuse-vs-allocate without tracking every room individually.',
    },
    {
      title: 'Insert Interval — three explicit cases in a single O(n) pass',
      language: 'java',
      code: `int[][] insert(int[][] intervals, int[] newInterval) {
    List<int[]> result = new ArrayList<>();
    int i = 0, n = intervals.length;

    while (i < n && intervals[i][1] < newInterval[0]) { // entirely BEFORE newInterval
        result.add(intervals[i++]);
    }

    while (i < n && intervals[i][0] <= newInterval[1]) { // OVERLAPPING newInterval — merge in place
        newInterval[0] = Math.min(newInterval[0], intervals[i][0]);
        newInterval[1] = Math.max(newInterval[1], intervals[i][1]);
        i++;
    }
    result.add(newInterval); // the fully-merged interval

    while (i < n) result.add(intervals[i++]); // entirely AFTER newInterval

    return result.toArray(new int[0][]);
}
// O(n) — the input is already sorted/non-overlapping, so no re-sort is needed;
// a single left-to-right pass correctly classifies every interval into one of the three buckets.`,
      explanation:
        'Because the input is guaranteed already sorted and non-overlapping, this never needs a full sort — it just needs to correctly recognize the boundary between the three buckets (before / overlapping / after) as it scans once, left to right.',
    },
  ],

  productionExample: `This exact algorithm — sort by start time, then use a min-heap of end times to
decide resource reuse vs allocation — is a direct, practical fit for computing the minimum number of
relationship managers or meeting rooms needed to handle a day's bookings without conflicts, precisely the
concurrency-adjacent scheduling problem underlying [[rm-web-portal]]'s meeting-booking engine at a
higher level.`,

  commonMistakes: [
    'Trying to solve interval problems without sorting first, leading to an unnecessarily complex or incorrect O(n²) comparison of every pair.',
    'Getting the overlap boundary condition wrong (using < instead of <=, or vice versa) depending on whether touching intervals count as overlapping for the specific problem.',
    'Using a nested loop to find room availability instead of a min-heap for the meeting-rooms variant, missing the O(n log n) optimization.',
    'Not handling the interval-insertion problem\'s three cases (entirely before, overlapping, entirely after) explicitly, leading to missed merges.',
  ],

  bestPractices: [
    'Always sort by start time as the first step for interval problems.',
    'Be explicit about whether interval boundaries are inclusive or exclusive for the specific problem\'s overlap definition.',
    'Use a min-heap of end times for resource-allocation-style interval problems (meeting rooms) instead of a nested comparison loop.',
  ],

  tradeoffs: [
    'Sort + linear scan (O(n log n) total, handles most interval problems) vs a nested-loop comparison (O(n²), unnecessary once sorting is applied).',
  ],

  interviewQuestions: [
    {
      question: 'Given a list of meeting time intervals, find the minimum number of conference rooms required. Walk through your approach.',
      answer: `Sort meetings by start time. Maintain a min-heap of the end times of all currently
"in-progress" (room-occupying) meetings. For each meeting in start-time order, check the heap\'s minimum
(the earliest-ending currently-active meeting) — if that end time is less than or equal to the current
meeting\'s start time, that room has freed up, so pop it and reuse the room (push the current meeting\'s end
time instead). If not, no room has freed up yet, so push the current meeting\'s end time as a NEW room
being used. At the end, the heap\'s size represents the maximum number of rooms simultaneously in use,
which is the answer — O(n log n) total, dominated by the initial sort.`,
      followUps: ['How would you modify this to also return WHICH room each meeting is assigned to, not just the total count?'],
      companyTags: ['Amazon', 'Uber', 'Microsoft', 'PhonePe'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- Universal first step for interval problems: sort by start time.
- Overlap check: a <= d AND c <= b (adjust for inclusive/exclusive boundaries per the problem).
- Merge intervals: single linear scan after sorting, extending or starting a new merged interval.
- Meeting rooms: min-heap of end times, reuse a room if its meeting has ended by the current start time.`,

  flashcards: [
    { front: 'What is the universal first step for interval problems?', back: 'Sort by start time — this turns overlap checking into a simple linear scan.' },
    { front: 'How do you find the minimum number of meeting rooms needed?', back: 'Sort by start time; use a min-heap of end times, reusing a room when its meeting has ended by the current meeting\'s start.' },
  ],

  quiz: [
    {
      question: 'What is almost always the correct first step when solving an interval overlap/merge problem?',
      options: ['Sort by interval length', 'Sort by start time', 'Use a HashMap', 'Binary search the intervals'],
      correctIndex: 1,
      explanation: 'Sorting by start time turns interval overlap detection into a simple linear scan comparing each interval only to the last processed one.',
    },
  ],

  revisionSummary: `Sort by start time first for virtually all interval problems. Merge overlapping
intervals via a single linear scan afterward. Use a min-heap of end times for meeting-room/resource-reuse
variants.`,

  relatedTopics: ['greedy', 'heaps-priority-queue', 'design-bookmyshow'],

  externalResources: [
    { title: 'NeetCode Roadmap', url: 'https://neetcode.io/roadmap', source: 'NeetCode', description: 'Includes a dedicated, well-sequenced interval-problems section.' },
  ],
};
