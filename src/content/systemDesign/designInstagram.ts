import type { Topic } from '@/types/content';

export const designInstagram: Topic = {
  slug: 'design-instagram',
  title: 'Design: Instagram (Photo Sharing)',
  category: 'system-design',
  subcategory: 'System Design',
  difficulty: 'advanced',
  estimatedReadMinutes: 22,
  tags: ['system-design', 'hld', 'feed', 'media-storage'],
  companies: ['Amazon', 'Google', 'Uber', 'Microsoft'],
  frequentlyAsked: true,

  overview: `Instagram-style design tests three distinct sub-problems at once: durable large-object (media)
storage separate from metadata, a feed-generation strategy that must serve read-heavy traffic at massive
fan-out ratios, and a CDN-backed delivery path for the actual images/videos — most candidates conflate these
into one storage layer, which is the main thing that distinguishes a strong answer.`,

  theory: `**Separate media storage from metadata**: The actual photo/video bytes belong in blob/object
storage (S3-style), never in the primary relational/NoSQL database — the DB stores only metadata (post ID,
caption, uploader, timestamp, and a POINTER/URL to the blob). This separation is standard for any media-heavy
system, distinct from and simpler than [[design-whatsapp]]'s connection-routing problem, since media reads
are stateless and heavily cacheable.

**Upload pipeline**: Client uploads directly to blob storage (often via a pre-signed URL, so the app
server's bandwidth isn't a bottleneck for large files) -> a background job generates multiple resolutions/
thumbnails (since serving a full-resolution image for a small feed thumbnail wastes bandwidth) -> metadata
row is written referencing all generated variants -> a CDN caches and serves the media geographically close
to each viewer.

**Feed generation — the core scaling decision**: Fan-out-on-write (push) pre-computes each follower's feed
at post time, writing the new post into every follower's feed cache/inbox — fast reads (feed is just a
lookup), but a celebrity with 50M followers makes a single post trigger 50M writes, an infeasible spike.
Fan-out-on-read (pull) computes a user's feed at request time by querying all people they follow — avoids
the celebrity write-spike problem, but every feed load becomes an expensive fan-in query. The standard
production answer is a HYBRID: fan-out-on-write for normal users (most accounts), fan-out-on-read (merged in
at request time) specifically for celebrity/high-follower-count accounts — capturing the read-speed benefit
for the common case without the write-amplification blowup for outliers.

**Feed ranking vs pure reverse-chronological**: Beyond just aggregating posts, a ranking model scores each
candidate post (recency, engagement prediction, relationship strength) — this is usually treated as "out of
scope, mention briefly" in an interview unless the interviewer specifically wants to go there, since it's a
separate ML-systems discussion.

**CDN and cache-friendliness**: Since a huge fraction of traffic is READS of the same popular media, an
aggressive CDN caching layer (long TTLs, since photo/video bytes are immutable once uploaded — a new upload
gets a new URL rather than mutating an old one) captures most read traffic before it ever reaches origin
storage.`,

  diagram: `flowchart TB
    Client["Client"] -->|"1. pre-signed URL upload"| Blob[("Blob Storage\\n(S3-style)")]
    Client -->|"2. create post metadata"| API["Post Service"]
    API --> MetaDB[("Metadata DB\\npost -> blob URL, caption")]
    API -->|"async"| ThumbJob["Thumbnail/Transcode Job"]
    ThumbJob --> Blob
    API -->|"fan-out-on-write\\n(normal users)"| FeedCache[("Follower Feed Caches")]
    API -.->|"celebrity posts:\\nfan-out-on-read"| Skip["Merged at feed-request time"]
    CDN["CDN"] --> Blob
    Client -->|"reads"| CDN`,

  examples: [
    {
      title: 'Hybrid feed fan-out — write path branches on follower count',
      language: 'java',
      code: `void publishPost(Post post, User author) {
    metadataStore.save(post); // durable first

    int followerCount = followerService.countFollowers(author.getId());
    if (followerCount < CELEBRITY_THRESHOLD) {
        // fan-out-on-write: push to every follower's precomputed feed cache
        List<String> followerIds = followerService.getFollowerIds(author.getId());
        for (String followerId : followerIds) {
            feedCache.prepend(followerId, post.getId()); // O(followers) writes, fine at this scale
        }
    }
    // else: celebrity account — do nothing here. Their posts are merged in
    // at READ time (fan-out-on-read) to avoid a multi-million-write spike.
}

List<Post> getFeed(String userId) {
    List<Post> precomputed = feedCache.getFeed(userId); // fast path: normal followees already pushed
    List<String> celebrityFollowees = followerService.getCelebrityFolloweeIds(userId);
    List<Post> celebrityPosts = postService.getRecentPosts(celebrityFollowees); // pulled at read time

    return mergeAndSort(precomputed, celebrityPosts); // merge both sources, sort by recency/rank
}`,
      explanation:
        'The threshold check at publish time is the entire hybrid strategy: below it, pay a bounded write cost per post for fast future reads; above it, defer the cost to read time (where it\'s naturally amortized across far fewer requests than the follower count) instead of triggering an unbounded write spike.',
    },
  ],

  productionExample: `The fan-out-on-write vs fan-out-on-read tradeoff is a direct instance of the general
"push vs pull" data-propagation choice that appears anywhere one write can affect a very large or very
uneven number of readers (e.g. a notification broadcast to variable-sized audiences) — the hybrid, threshold-
based approach used here generalizes directly to those cases too.`,

  commonMistakes: [
    'Storing media bytes directly in the primary database instead of blob/object storage with only a URL reference in the DB.',
    'Using pure fan-out-on-write for ALL accounts, causing a catastrophic write spike when a celebrity account posts.',
    'Using pure fan-out-on-read for ALL accounts, making every feed load an expensive fan-in query even for typical users with few followees.',
    'Serving full-resolution images for feed thumbnails instead of generating and serving appropriately-sized variants.',
    'Not putting a CDN in front of media storage, sending all read traffic to origin storage unnecessarily.',
  ],

  bestPractices: [
    'Store media in blob/object storage; keep only metadata + URLs in the primary database.',
    'Use a hybrid fan-out strategy: push (fan-out-on-write) for normal accounts, pull (fan-out-on-read) for high-follower-count accounts.',
    'Generate multiple media resolutions/thumbnails asynchronously after upload, not synchronously in the request path.',
    'Use pre-signed URLs so large media uploads bypass the application server entirely.',
    'Cache aggressively via CDN — media is immutable once uploaded (new upload = new URL), making it extremely cache-friendly.',
  ],

  tradeoffs: [
    'Fan-out-on-write (fast reads, catastrophic write spike for high-follower accounts) vs fan-out-on-read (bounded writes, expensive per-read fan-in) — hybrid captures the best of both by branching on follower count.',
    'Synchronous thumbnail generation (post visible immediately with a placeholder wait) vs asynchronous (post available faster, thumbnails appear moments later) — async is standard for a good perceived-latency tradeoff.',
  ],

  interviewQuestions: [
    {
      question: 'How would you design the feed-generation system so that a celebrity account with 50 million followers posting doesn\'t overwhelm the system?',
      answer: `I\'d use a hybrid fan-out strategy rather than a single approach for all accounts. For
typical accounts (below some follower-count threshold), use fan-out-on-write: when they post, push that
post\'s ID into every follower\'s precomputed feed cache — this keeps feed reads fast (just a cache lookup)
and is fine because the write cost is bounded by a normal follower count. For accounts above the threshold
(celebrities), skip the push entirely at post time — instead, at feed READ time, separately fetch each
celebrity followee\'s recent posts directly and merge them into the requesting user\'s feed. This avoids
ever triggering a single write operation that fans out to tens of millions of follower feed caches at once,
while keeping the common case (most users, most posts) on the fast precomputed-read path.`,
      followUps: [
        'How would you design the media upload pipeline so a large video upload doesn\'t block or overload the application server?',
        'How would you incorporate ranking (not just chronological order) into this feed design?',
      ],
      companyTags: ['Amazon', 'Google', 'Uber'],
      difficulty: 'hard',
    },
  ],

  cheatSheet: `- Media in blob/object storage; DB stores only metadata + URL references.
- Hybrid feed fan-out: fan-out-on-write for normal accounts, fan-out-on-read for celebrity accounts.
- Generate thumbnails/resolutions asynchronously after upload, not in the request path.
- Pre-signed URLs let large uploads bypass the application server.
- CDN caches media aggressively — content is immutable once uploaded (new upload = new URL).`,

  flashcards: [
    { front: 'Why is fan-out-on-write alone dangerous for celebrity accounts?', back: 'A single post would trigger writes to every follower\'s feed cache — infeasible at tens of millions of followers.' },
    { front: 'What is the hybrid feed strategy?', back: 'Fan-out-on-write (push) for normal accounts below a follower threshold; fan-out-on-read (pull, merged at request time) for accounts above it.' },
    { front: 'Where should photo/video bytes be stored, and where does the database fit in?', back: 'Bytes go in blob/object storage; the database stores only metadata and a URL reference to the blob.' },
  ],

  quiz: [
    {
      question: 'Why does a hybrid fan-out-on-write/fan-out-on-read strategy outperform using just one approach for all accounts?',
      options: [
        'It uses less code',
        'It avoids both the celebrity write-spike problem and the expensive per-read fan-in cost for typical users',
        'It removes the need for a CDN',
        'It only affects video content, not photos',
      ],
      correctIndex: 1,
      explanation: 'Branching by follower count captures fast precomputed reads for the common case while avoiding an unbounded write spike for high-follower accounts.',
    },
  ],

  revisionSummary: `Separate media (blob storage) from metadata (database). Use a hybrid fan-out strategy
for feed generation: push for normal accounts, pull for celebrity accounts, merged at read time. Generate
media variants asynchronously and serve via CDN with long TTLs.`,

  relatedTopics: ['caching-strategies', 'sharding-and-replication', 'design-notification-service'],

  externalResources: [
    { title: "Instagram's Engineering Blog", url: 'https://instagram-engineering.com/', source: 'Instagram Engineering', description: "Real engineering write-ups from Instagram's own team on scaling their systems." },
  ],
};
