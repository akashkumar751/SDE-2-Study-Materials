import type { Topic } from '@/types/content';

export const designBookmyshow: Topic = {
  slug: 'design-bookmyshow',
  title: 'Design: BookMyShow',
  category: 'system-design',
  subcategory: 'System Design',
  difficulty: 'advanced',
  estimatedReadMinutes: 20,
  tags: ['system-design', 'hld', 'booking', 'concurrency'],
  companies: ['Amazon', 'Flipkart', 'PhonePe', 'Uber'],
  frequentlyAsked: true,

  overview: `A ticket-booking system (movies, events) is a favorite system design question because its
core hard problem — preventing the same seat from being sold twice under high concurrent demand for a
popular show — is a concentrated, high-stakes version of the concurrency correctness problem that shows up
across many real systems (see the direct real-world parallel in [[rm-web-portal]]'s meeting-booking
engine).`,

  theory: `**Core hard problem: seat-level concurrency**: For a popular show, hundreds of users may try to
book the same seat within milliseconds of each other when tickets open. The system must guarantee exactly
one of them succeeds, without either double-selling a seat or needlessly serializing all bookings across
different seats/shows.

**Seat locking strategies**:
- **Pessimistic locking** — when a user selects seats, acquire a short-lived lock (e.g. a Redis key with
  TTL) on those specific seats, held for a checkout window (e.g. 5-10 minutes); other users see those seats
  as temporarily unavailable. If checkout doesn't complete before the TTL, the lock expires and the seat
  becomes available again automatically.
- **Optimistic locking** — let multiple users proceed to checkout with the same seat, and use a database
  version/uniqueness constraint at the final booking-confirmation step to guarantee only one succeeds; the
  loser sees a "seat no longer available" error at payment time rather than at selection time.
Most real systems use a hybrid: an optimistic short-term "hold" (giving the user a good UX signal quickly)
backed by a database-level unique constraint as the ultimate correctness guarantee — never trusting the
lock alone.

**Data model**: Shows (movie/event, venue, time slot), Seats (per show, with status: AVAILABLE/LOCKED/
BOOKED), Bookings (user, seats, payment status). A unique constraint on (show_id, seat_id) where status =
BOOKED is the final correctness backstop regardless of what application-level locking does.

**High-demand show handling**: For extremely popular shows (a new blockbuster's opening night), a
virtual waiting room / queueing system in front of the actual booking flow smooths a traffic spike into a
steady, manageable rate of users entering the seat-selection page, rather than letting a stampede overwhelm
the booking service directly.

**Search and discovery**: Finding shows by movie/venue/time is a read-heavy, filterable search problem —
a good fit for Elasticsearch (see [[elasticsearch]]) rather than complex SQL joins/filters, especially
combined with heavy caching of popular/upcoming show listings.

**Payment integration**: Booking confirmation should only happen after payment success, using a pattern
similar to the Saga approach (see [[microservices-fundamentals]]): reserve seats -> initiate payment -> on
success, confirm booking; on failure/timeout, release the seat reservation (compensating action).`,

  diagram: `sequenceDiagram
    participant UserA
    participant UserB
    participant API as Booking API
    participant Redis as Redis (seat lock)
    participant DB as DB (unique constraint)

    UserA->>API: Select seat A1
    API->>Redis: SET lock:A1 (NX, TTL 10min)
    Redis-->>API: Lock acquired
    UserB->>API: Select seat A1 (concurrent)
    API->>Redis: SET lock:A1 (NX)
    Redis-->>API: Lock NOT acquired (already held)
    API-->>UserB: "Seat currently held by another user"
    UserA->>API: Complete payment
    API->>DB: INSERT booking (unique on show_id, seat_id)
    DB-->>API: Success
    API->>Redis: Release lock:A1 (booking confirmed)`,

  examples: [
    {
      title: 'Seat hold with Redis TTL + DB unique constraint as the final guard',
      language: 'java',
      code: `boolean holdSeat(String showId, String seatId, String userId) {
    String lockKey = "seat-lock:" + showId + ":" + seatId;
    Boolean acquired = redisTemplate.opsForValue()
        .setIfAbsent(lockKey, userId, Duration.ofMinutes(10));
    return Boolean.TRUE.equals(acquired);
}

@Transactional
void confirmBooking(String showId, String seatId, String userId) {
    // The Redis hold made this the likely winner, but the DB constraint is the
    // actual correctness guarantee — it's what prevents a double-sale even if
    // the Redis lock logic had a bug or the lock already expired.
    bookingRepository.save(new Booking(showId, seatId, userId)); // unique constraint on (showId, seatId)
    redisTemplate.delete("seat-lock:" + showId + ":" + seatId);
}`,
    },
  ],

  productionExample: `This exact pattern — a fast, short-TTL distributed lock for good UX, backed by a
database-level uniqueness constraint as the non-negotiable correctness guarantee — mirrors the concurrency
design used in [[rm-web-portal]]'s meeting-booking engine, which cut double-booking incidents by 80% using
precisely this combination rather than relying on either mechanism alone.`,

  commonMistakes: [
    'Relying solely on a Redis lock for correctness without a database-level constraint as the final backstop.',
    'Holding seat locks indefinitely (no TTL), permanently blocking seats abandoned mid-checkout.',
    'Not handling the high-demand traffic spike case (opening-night bookings) with any queueing/smoothing mechanism.',
    'Confirming a booking before payment success, risking seats being marked booked without actual payment.',
    'Using complex SQL joins for show search/discovery instead of a purpose-built search index.',
  ],

  bestPractices: [
    'Use a short-TTL distributed lock for the seat-selection UX, backed by a database unique constraint as the real correctness guarantee.',
    'Release locks automatically via TTL expiration for abandoned checkouts.',
    'Only confirm a booking after payment success, with a compensating seat-release action on payment failure/timeout.',
    'Use a search index (Elasticsearch) for show discovery, with caching for popular/upcoming listings.',
    'Add a virtual waiting room for extremely high-demand shows to smooth traffic spikes.',
  ],

  tradeoffs: [
    'Pessimistic seat locking (immediate feedback, blocks others during checkout) vs fully optimistic (better throughput, but users can reach checkout only to find the seat taken).',
    'Fan-out via queueing/waiting room (protects the system, adds user-facing wait) vs direct access (faster for users, risks overload during flash-demand events).',
  ],

  interviewQuestions: [
    {
      question: 'How do you prevent the same seat from being sold to two different users for a popular show?',
      answer: `Two layers: first, a fast distributed lock (e.g. Redis SET NX with a TTL matching the
checkout window) gives immediate feedback — once a user selects a seat, others see it as held. This alone
isn\'t sufficient as the sole correctness guarantee (a bug, a lock expiring mid-transaction, or split-brain
scenarios could theoretically allow a race), so the actual non-negotiable guarantee is a database-level
unique constraint on (show_id, seat_id) for confirmed bookings — even if two requests somehow both believed
they held the lock, only one INSERT can succeed against that constraint, and the other fails cleanly and
can be told the seat is no longer available.`,
      followUps: [
        'What happens to a user\'s seat hold if they abandon the checkout flow halfway through?',
        'How would you handle an extremely high-demand show (e.g. a blockbuster\'s opening night) where thousands of users hit the booking page simultaneously?',
      ],
      companyTags: ['Amazon', 'Flipkart', 'PhonePe', 'Uber'],
      difficulty: 'hard',
    },
  ],

  cheatSheet: `- Core problem: prevent double-selling a seat under high concurrent demand for the same show.
- Layer it: fast Redis TTL-based hold for UX + DB unique constraint on (show_id, seat_id) as the real correctness guarantee.
- Only confirm booking after payment success; release the hold on failure/timeout (Saga-style compensation).
- Use Elasticsearch for show search/discovery; cache popular listings.
- Virtual waiting room for extreme-demand shows to smooth traffic spikes.`,

  flashcards: [
    { front: 'What is the ultimate correctness guarantee against double-booking a seat?', back: 'A database-level unique constraint on (show_id, seat_id) — never trust a distributed lock alone.' },
    { front: 'Why give seat holds a TTL?', back: 'So abandoned checkouts automatically release the seat instead of blocking it indefinitely.' },
    { front: 'When should a booking be confirmed?', back: 'Only after payment success, with a compensating seat-release action if payment fails or times out.' },
  ],

  quiz: [
    {
      question: 'What is the recommended ultimate safeguard against two users both successfully booking the same seat, even if the distributed lock logic has a bug?',
      options: ['A longer TTL on the Redis lock', 'A database-level unique constraint on (show_id, seat_id)', 'More frequent polling', 'Client-side validation'],
      correctIndex: 1,
      explanation: 'The database constraint is the only guarantee that holds regardless of application-level locking bugs or edge cases.',
    },
  ],

  revisionSummary: `Combine a fast Redis TTL-based seat hold (good UX) with a database unique constraint
(real correctness guarantee) to prevent double-booking. Only confirm bookings post-payment, with
compensating release on failure. Use search indexing for discovery and a waiting room for extreme demand.`,

  relatedTopics: ['rm-web-portal', 'caching-strategies', 'microservices-fundamentals'],

  externalResources: [
    {
      title: 'System Design Primer — Scaling a Web Application',
      url: 'https://github.com/donnemartin/system-design-primer/blob/master/solutions/system_design/scaling_aws/README.md',
      source: 'GitHub',
      description: 'A worked example of scaling a booking-style web application step by step.',
    },
  ],
};
