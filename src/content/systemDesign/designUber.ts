import type { Topic } from '@/types/content';

export const designUber: Topic = {
  slug: 'design-uber',
  title: 'Design: Uber (Ride-Hailing / Location Matching)',
  category: 'system-design',
  subcategory: 'System Design',
  difficulty: 'advanced',
  estimatedReadMinutes: 22,
  tags: ['system-design', 'hld', 'geospatial', 'matching'],
  companies: ['Uber', 'Amazon', 'Google', 'Microsoft'],
  frequentlyAsked: true,

  overview: `Ride-hailing design is dominated by ONE hard sub-problem that most other system-design
questions don't touch at all: efficient geospatial "find nearby drivers" queries against constantly-moving
data — a plain SQL query with lat/long WHERE clauses doesn't scale, and picking the right spatial-indexing
approach is the central signal in this question.`,

  theory: `**Why naive lat/long range queries fail**: "Find drivers within 2km" as a plain WHERE lat BETWEEN
... AND long BETWEEN ... query against a normal B-tree index is inefficient — a 2D range doesn't map cleanly
onto a 1D-sorted index, and driver locations update constantly (every few seconds per driver), making
naive index maintenance expensive at scale too.

**Geospatial indexing — Geohashing or a Quadtree**: Geohashing encodes a (lat, long) pair into a single
string where nearby locations tend to share string prefixes (recursively subdividing the map into a grid) —
this converts a 2D proximity problem into a 1D string-prefix-matching problem, which regular indexes/
databases handle efficiently. A Quadtree achieves a similar goal by recursively subdividing space into four
quadrants only where needed (denser areas get subdivided further, sparse areas stay coarse) — better adapted
to non-uniform driver density (dense in a city center, sparse in a rural area) than a fixed-precision geohash
grid. Either structure turns "find nearby drivers" into an efficient lookup instead of a full scan.

**Driver location updates at very high frequency**: Every active driver pings their location every few
seconds — at scale (hundreds of thousands of concurrent drivers), this is itself a significant write-
throughput problem, typically handled by writing location updates to an in-memory geospatial store (Redis
supports geospatial commands directly, backed by a sorted-set + geohash internally) rather than a
disk-backed relational database, since only the LATEST location per driver matters (no need to durably store
every historical ping in the hot path).

**Matching algorithm**: Given a rider's request, query the geospatial index for nearby AVAILABLE drivers,
then rank candidates (distance, ETA considering actual road network — not straight-line distance, driver
rating, vehicle type match) and dispatch to the best match — with a fallback to progressively widen the
search radius if no driver is found nearby, and a timeout/reassignment if the first-choice driver doesn't
accept within a few seconds.

**Consistency during matching — avoiding double-booking**: Two riders' requests could concurrently be
matched to the same driver if matching isn't atomic — solved with the same "atomic claim" pattern seen in
[[design-bookmyshow]]'s seat booking and [[design-parking-lot]]'s spot assignment: marking a driver
"pending assignment" is an atomic compare-and-swap-style operation, not a check-then-act race.

**Trip state and pricing**: Once matched, the trip itself is a state machine (REQUESTED -> DRIVER_ASSIGNED
-> DRIVER_ARRIVED -> IN_PROGRESS -> COMPLETED), similar in spirit to [[design-vending-machine]]'s
state-machine modeling. Dynamic/surge pricing is computed from the same real-time supply (available
drivers) vs demand (ride requests) signal already being tracked in the geospatial index for a given area.`,

  diagram: `flowchart TB
    Driver["Driver App"] -->|"location ping every ~4s"| LocationService["Location Ingestion Service"]
    LocationService --> GeoStore[("Geospatial Store\\n(Redis GEO / Quadtree)")]
    Rider["Rider requests ride"] --> MatchService["Matching Service"]
    MatchService -->|"nearby available drivers"| GeoStore
    MatchService --> Ranker["Rank by ETA, rating,\\nvehicle type"]
    Ranker --> Dispatch["Dispatch to best driver\\n(atomic claim, timeout + fallback)"]
    Dispatch --> TripSM["Trip State Machine"]
    GeoStore -.supply/demand signal.-> Pricing["Surge Pricing Engine"]`,

  examples: [
    {
      title: 'Geohash-based nearby-driver lookup with atomic claim to prevent double-booking',
      language: 'java',
      code: `class DriverMatchingService {
    private final GeoStore geoStore; // Redis GEO commands or equivalent

    List<Driver> findNearbyAvailableDrivers(double lat, double lon, double radiusKm) {
        // GEO-radius query — backed by geohash internally, avoids a full table scan
        List<Driver> candidates = geoStore.geoRadius(lat, lon, radiusKm);
        return candidates.stream()
            .filter(Driver::isAvailable)
            .sorted(Comparator.comparingDouble(d -> estimateEtaMinutes(d, lat, lon)))
            .collect(Collectors.toList());
    }

    Optional<Driver> matchRide(RideRequest request) {
        double searchRadius = 2.0; // km, widened progressively if no match found
        for (int attempt = 0; attempt < 3; attempt++) {
            List<Driver> candidates = findNearbyAvailableDrivers(
                request.getLat(), request.getLon(), searchRadius);

            for (Driver driver : candidates) {
                // Atomic claim: compare-and-swap style, not check-then-act —
                // prevents two concurrent ride requests from both grabbing the same driver.
                if (driverStatusStore.tryClaim(driver.getId(), request.getId())) {
                    return Optional.of(driver);
                }
                // claim failed (already taken by a concurrent request) -> try next candidate
            }
            searchRadius *= 2; // widen search if nobody nearby was actually claimable
        }
        return Optional.empty(); // no driver found even after widening
    }
}
// tryClaim() must be a single atomic operation (e.g. Redis SETNX / a DB row-level
// lock) — anything resembling "check isAvailable, then separately set unavailable"
// has a race window where two requests can both succeed.`,
      explanation:
        'The retry loop with progressively widening search radius, combined with atomic claim-and-fallback-to-next-candidate, together handle both "no driver nearby" and "driver we picked was just claimed by someone else" without ever double-booking a single driver.',
    },
  ],

  productionExample: `Redis's native GEO commands (GEOADD, GEORADIUS) are a direct production
implementation of the geohash-backed proximity index described here, and the atomic-claim pattern for
driver matching is the same "atomic claim operation, not check-then-act" principle that recurs across every
resource-assignment-under-concurrency problem in this platform's system-design content — recognizing it as
one reusable pattern (not a ride-hailing-specific trick) is itself a strong interview signal.`,

  commonMistakes: [
    'Using a plain SQL WHERE clause on lat/long columns for "find nearby drivers" instead of a proper geospatial index (geohash or quadtree).',
    'Writing every driver location ping to a durable relational database in the hot path, when only the latest location per driver actually matters.',
    'Matching a driver to a rider with a check-then-act pattern instead of an atomic claim, risking double-booking under concurrency.',
    'Using straight-line distance instead of road-network-aware ETA for ranking/matching candidate drivers.',
    'Not having a fallback (widen search radius, reassign on timeout) when the nearest driver doesn\'t accept or none are found nearby.',
  ],

  bestPractices: [
    'Use a geospatial index (geohash-based, e.g. Redis GEO, or a quadtree for non-uniform density) for nearby-driver queries — never plain lat/long range scans.',
    'Store live driver locations in an in-memory geospatial store, not a disk-backed relational database, since only the latest position matters.',
    'Make driver assignment an atomic claim operation to prevent double-booking under concurrent ride requests.',
    'Rank candidate drivers by road-network ETA, not straight-line distance.',
    'Design matching with a progressive-widen-and-retry fallback and an acceptance timeout with reassignment.',
  ],

  tradeoffs: [
    'Geohash-based indexing (simple, maps to string-prefix matching, fixed grid granularity) vs quadtree (adapts to non-uniform density, more complex to implement/maintain).',
    'In-memory geospatial store for live locations (fast, ephemeral, ideal for "latest position only" semantics) vs durable storage (guarantees no data loss, but unnecessary and slower for a value that\'s stale within seconds anyway).',
  ],

  interviewQuestions: [
    {
      question: 'How would you design the system to efficiently find nearby available drivers for a ride request, given hundreds of thousands of drivers whose locations update every few seconds?',
      answer: `A plain SQL query filtering on latitude/longitude columns doesn\'t scale for this, since a
2D proximity query doesn\'t map efficiently onto a standard 1D-sorted index, and driver locations change too
frequently for that approach to keep up. Instead, I\'d use a geospatial index — either geohashing (which
encodes lat/long into a string where nearby locations share prefixes, turning 2D proximity into 1D
string-prefix matching) or a quadtree (which adapts better to non-uniform driver density, subdividing dense
areas like a city center more finely than sparse rural areas). Driver location pings would be written to an
in-memory geospatial store like Redis (which has native GEO commands built on exactly this geohash
approach) rather than a disk-backed relational database, since only each driver\'s LATEST position actually
matters for matching — there\'s no need to durably persist every few-second ping in the hot path. A ride
request then queries this index for nearby available drivers, ranks them by road-network-aware ETA, and
dispatches to the best candidate using an atomic claim operation (to prevent two concurrent requests from
matching to the same driver), with a fallback to progressively widen the search radius if no driver is
found or claimable nearby.`,
      followUps: [
        'How would you prevent two simultaneous ride requests from being matched to the same driver?',
        'How would you design dynamic/surge pricing on top of this system?',
      ],
      companyTags: ['Uber', 'Amazon', 'Google'],
      difficulty: 'hard',
    },
  ],

  cheatSheet: `- "Find nearby drivers" needs a geospatial index (geohash or quadtree) — never plain lat/long range queries.
- Geohash: encodes lat/long into a prefix-matchable string. Quadtree: adapts to non-uniform density.
- Live driver locations belong in an in-memory geospatial store (e.g. Redis GEO) — only the latest matters.
- Driver matching must be an ATOMIC claim, not check-then-act, to prevent double-booking.
- Rank candidates by road-network ETA, not straight-line distance; widen search radius as a fallback.`,

  flashcards: [
    { front: 'Why don\'t plain SQL lat/long WHERE clauses scale for "find nearby drivers"?', back: 'A 2D proximity query doesn\'t map efficiently onto a standard 1D-sorted index, and location data changes too frequently for naive index maintenance to keep up.' },
    { front: 'What does geohashing do, conceptually?', back: 'Encodes a (lat, long) pair into a string where nearby locations share prefixes — turning 2D proximity into 1D string-prefix matching.' },
    { front: 'How is driver double-booking prevented during matching?', back: 'An atomic claim operation (compare-and-swap style), not a check-then-act race, when assigning a driver to a ride request.' },
  ],

  quiz: [
    {
      question: 'Why is a geohash-based (or quadtree-based) index preferred over a plain lat/long range query for finding nearby drivers?',
      options: [
        'It uses less storage overall',
        'It converts an inefficient 2D proximity search into an efficient index lookup',
        'It removes the need for a matching algorithm entirely',
        'It only works for a fixed number of drivers',
      ],
      correctIndex: 1,
      explanation: 'Geohashing/quadtrees turn 2D spatial proximity into a form (string prefixes or spatial subdivision) that standard indexes can query efficiently, unlike a raw lat/long range scan.',
    },
  ],

  revisionSummary: `Ride-hailing design centers on geospatial indexing (geohash or quadtree) for
efficient "find nearby drivers" queries, live location storage in an in-memory geospatial store, and atomic
driver-claim operations during matching to prevent double-booking — with ranking by road-network ETA and a
progressive-widen fallback.`,

  relatedTopics: ['design-bookmyshow', 'design-parking-lot', 'design-distributed-cache'],

  externalResources: [
    { title: 'Redis Geospatial Commands', url: 'https://redis.io/docs/latest/develop/data-types/geospatial/', source: 'Redis Documentation', description: 'Official docs for the geohash-backed GEO commands referenced in this design.' },
  ],
};
