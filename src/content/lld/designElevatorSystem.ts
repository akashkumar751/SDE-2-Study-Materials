import type { Topic } from '@/types/content';

export const designElevatorSystem: Topic = {
  slug: 'design-elevator-system',
  title: 'Design: Elevator System',
  category: 'lld-machine-coding',
  subcategory: 'LLD & Machine Coding',
  difficulty: 'advanced',
  estimatedReadMinutes: 18,
  tags: ['lld', 'machine-coding', 'oop-design', 'state-machine'],
  companies: ['Amazon', 'Microsoft', 'Uber'],
  frequentlyAsked: true,

  overview: `Elevator system design tests state-machine thinking and scheduling-algorithm design more than
raw OOP structure — the interesting part isn't the class diagram, it's how an elevator decides which request
to serve next when it's mid-journey and a new request arrives.`,

  theory: `**Core entities**: ElevatorController (owns all elevators, routes requests), Elevator (has state:
current floor, direction, door status, an internal request queue), Request (external hall call: floor +
direction; internal car call: destination floor), Door, Display.

**External vs internal requests**: A hall call (pressing UP/DOWN on a floor) doesn't specify a destination —
any elevator can be dispatched. A car call (pressing a floor number inside the elevator) is destination-
specific and MUST be served by that specific elevator. Modeling these as two distinct request types (rather
than one generic "go to floor X" type) is the first design decision that separates a good answer from a
naive one.

**The SCAN/LOOK algorithm ("elevator algorithm")**: An elevator should NOT serve requests in arrival order —
it should continue in its current direction, picking up all requests along the way, until no more requests
exist in that direction, then reverse. This is literally the SCAN disk-scheduling algorithm applied to
floors — minimizes total direction reversals and average wait time compared to FIFO.

**State machine**: An elevator is naturally modeled as a state machine: IDLE -> MOVING_UP / MOVING_DOWN ->
DOORS_OPENING -> DOORS_OPEN -> DOORS_CLOSING -> (back to MOVING or IDLE). Modeling this explicitly (State
pattern, or even just an enum + transition table) prevents illegal transitions (e.g. moving with doors open)
that ad-hoc boolean-flag-based code tends to allow accidentally.

**Elevator selection (dispatch) strategy**: When a hall call comes in, which of N elevators should respond?
A pluggable strategy (nearest idle elevator, elevator already moving toward that floor in the same
direction, least-loaded elevator) — exactly the same Strategy-pattern instinct as [[design-parking-lot]]'s
spot assignment, since "which resource serves this request" is a recurring LLD shape.

**Concurrency**: Multiple hall calls and car calls arrive concurrently from different floors/elevators —
the request queue per elevator must be thread-safe, and dispatch decisions must not race (two hall calls
being assigned to the same elevator in a way that double-books capacity).`,

  diagram: `flowchart TB
    Controller["ElevatorController"] --> E1["Elevator 1\\n(state: MOVING_UP, floor 3)"]
    Controller --> E2["Elevator 2\\n(state: IDLE, floor 0)"]
    HallCall["Hall Call: floor 5, UP"] -->|"DispatchStrategy picks best elevator"| Controller
    E1 --> Queue1["Request Queue (SCAN order)\\n[floor 4, floor 7]"]
    E1 --> SM["State Machine:\\nIDLE -> MOVING -> DOORS_OPEN -> ..."]`,

  examples: [
    {
      title: 'Elevator request queue using SCAN — always finish the current direction first',
      language: 'java',
      code: `class Elevator {
    private int currentFloor;
    private Direction direction = Direction.IDLE;
    private final TreeSet<Integer> upRequests = new TreeSet<>();   // sorted ascending
    private final TreeSet<Integer> downRequests = new TreeSet<>(Comparator.reverseOrder()); // descending

    synchronized void addRequest(int floor) {
        if (floor > currentFloor) upRequests.add(floor);
        else if (floor < currentFloor) downRequests.add(floor);
    }

    synchronized Integer nextStop() {
        if (direction == Direction.UP || direction == Direction.IDLE) {
            Integer next = upRequests.ceiling(currentFloor + 1); // next request ABOVE current floor
            if (next != null) { direction = Direction.UP; return next; }
        }
        Integer next = downRequests.floor(currentFloor - 1); // next request BELOW current floor
        if (next != null) { direction = Direction.DOWN; return next; }

        // No requests in either direction remaining -> check the other queue before going idle
        if (!upRequests.isEmpty()) { direction = Direction.UP; return upRequests.first(); }
        direction = Direction.IDLE;
        return null;
    }

    synchronized void arriveAt(int floor) {
        currentFloor = floor;
        upRequests.remove(floor);
        downRequests.remove(floor);
    }
}
// TreeSet.ceiling()/floor() give O(log n) "next request in this direction" lookups —
// the SCAN behavior falls out naturally from always exhausting one sorted set before switching.`,
      explanation:
        'Using two separate sorted sets (one for pending stops above, one for below) makes SCAN nearly free to implement: ceiling()/floor() directly answer "what\'s the next stop without changing direction," which is the entire algorithm.',
    },
  ],

  productionExample: `The SCAN scheduling principle — serve requests in the current direction of travel
before reversing, rather than FIFO — is the same idea behind disk I/O schedulers and elevator-style batch
job processors that must minimize costly direction changes (seek time on disk, context-switch cost in job
processing) rather than blindly processing requests in arrival order.`,

  commonMistakes: [
    'Serving requests strictly in arrival order (FIFO) instead of SCAN, causing unnecessary direction reversals and poor average wait time.',
    'Not distinguishing hall calls (any elevator can serve) from car calls (must be served by that specific elevator), conflating them into one request type.',
    'Modeling elevator state with loose boolean flags instead of an explicit state machine, allowing illegal states (e.g. moving with doors open) to occur.',
    'Ignoring the dispatch/elevator-selection problem entirely and hardcoding "always send elevator 1".',
    'Not considering thread-safety for concurrent hall calls arriving from multiple floors simultaneously.',
  ],

  bestPractices: [
    'Implement SCAN (or LOOK) — finish serving all requests in the current direction before reversing.',
    'Model hall calls and car calls as distinct request types with different dispatch semantics.',
    'Use an explicit state machine (State pattern or enum + transition table) for elevator status.',
    'Make elevator dispatch (hall call -> which elevator) a pluggable strategy, anticipating "optimize for X" follow-ups.',
    'Synchronize access to each elevator\'s request queue for thread-safe concurrent request handling.',
  ],

  tradeoffs: [
    'SCAN/LOOK (better average wait time, more complex to implement) vs FIFO (trivial to implement, poor performance under load with requests from multiple floors).',
    'Centralized dispatch controller (global optimization possible, single point of coordination) vs each elevator independently deciding (simpler, but can\'t globally optimize load balance across elevators).',
  ],

  interviewQuestions: [
    {
      question: 'How would an elevator decide which request to serve next if it\'s moving up and a new request comes in from a floor below its current position?',
      answer: `Using the SCAN algorithm, the elevator continues serving all pending requests in its
CURRENT direction (up) first — it does not immediately reverse for the new lower-floor request. Only once
there are no more pending requests above its current position does it reverse direction and begin serving
requests below, picking them up in descending order as it now moves down. This is modeled with two sorted
collections (or one bidirectional sorted structure): pending stops above the current floor and pending
stops below, and the elevator exhausts the "above" set (in ascending order) before switching to the
"below" set (in descending order). This minimizes total direction reversals and gives much better average
wait time than naively serving requests in arrival order.`,
      followUps: [
        'How would you design the dispatch logic that decides WHICH of several elevators responds to a new hall call?',
        'How would you handle an elevator going out of service mid-journey with pending requests?',
      ],
      companyTags: ['Amazon', 'Microsoft', 'Uber'],
      difficulty: 'hard',
    },
  ],

  cheatSheet: `- Hall call (floor + direction, any elevator) vs car call (specific floor, THIS elevator only).
- SCAN/LOOK: finish all requests in current direction before reversing — not FIFO.
- Model elevator state explicitly: IDLE / MOVING_UP / MOVING_DOWN / DOORS_OPEN / DOORS_CLOSING.
- Dispatch (which elevator serves a hall call) should be a pluggable strategy.
- Synchronize per-elevator request queues for concurrent request safety.`,

  flashcards: [
    { front: 'What is the difference between a hall call and a car call?', back: 'A hall call (floor + direction) can be served by any elevator; a car call (destination floor pressed inside) must be served by that specific elevator.' },
    { front: 'What scheduling algorithm should an elevator use, and why not FIFO?', back: 'SCAN/LOOK — finish serving requests in the current direction before reversing. FIFO causes unnecessary direction reversals and worse average wait time.' },
  ],

  quiz: [
    {
      question: 'Why does the SCAN algorithm generally outperform FIFO for elevator request scheduling?',
      options: [
        'SCAN uses less memory',
        'SCAN minimizes direction reversals by finishing all requests in the current direction first',
        'SCAN always serves the closest request first',
        'There is no real difference',
      ],
      correctIndex: 1,
      explanation: 'By exhausting requests in the current direction before reversing, SCAN avoids the wasted travel and reversals that arrival-order (FIFO) scheduling would cause.',
    },
  ],

  revisionSummary: `Elevator LLD centers on: distinguishing hall calls from car calls, using SCAN/LOOK
(not FIFO) for request ordering, modeling elevator status as an explicit state machine, and making
elevator-dispatch a pluggable strategy for multi-elevator systems.`,

  relatedTopics: ['design-parking-lot', 'behavioral-patterns', 'oop-principles'],

  externalResources: [
    { title: 'SCAN (Elevator) Disk Scheduling Algorithm', url: 'https://www.geeksforgeeks.org/scan-elevator-disk-scheduling-algorithms/', source: 'GeeksforGeeks', description: 'Background on the SCAN algorithm this design directly borrows from.' },
  ],
};
