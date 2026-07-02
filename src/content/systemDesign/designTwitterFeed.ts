import type { Topic } from '@/types/content';

export const designTwitterFeed: Topic = {
  slug: 'design-twitter-feed',
  title: 'Design: Twitter (News Feed & Timeline)',
  category: 'system-design',
  subcategory: 'System Design',
  difficulty: 'advanced',
  estimatedReadMinutes: 20,
  tags: ['system-design', 'hld', 'feed', 'fan-out'],
  companies: ['Amazon', 'Google', 'Uber', 'Microsoft'],
  frequentlyAsked: true,

  overview: `Twitter's timeline is the single most commonly asked "design a feed" question, and it's
essentially a purer version of [[design-instagram]]'s feed problem: no media-pipeline complexity to
distract from the actual core challenge — fan-out strategy under an extremely skewed follower-count
distribution (some accounts have 100M+ followers, most have a handful).`,

  theory: `**Same fan-out fundamentals, more extreme skew**: Fan-out-on-write (push a new tweet into every
follower's timeline cache) gives fast reads but breaks catastrophically for high-follower accounts.
Fan-out-on-read (pull each followee's recent tweets at request time) avoids the write-spike but makes every
timeline load expensive. Twitter's actual production approach (well-documented publicly) is the same hybrid
covered in [[design-instagram]]: push for regular accounts, pull-and-merge for accounts above a follower
threshold — worth naming explicitly as "the same hybrid pattern," since recognizing it as a REUSABLE pattern
(not a one-off Twitter-specific trick) is itself a signal of maturity.

**Timeline storage — a per-user list, not a query**: Each user's precomputed timeline is stored as a
bounded-length list (e.g. most recent ~800 tweet IDs) in a fast key-value store (Redis-style), NOT computed
via a live JOIN/query across a tweets table and a followers table on every page load — the precomputed list
is what fan-out-on-write is actually populating.

**Read path for a home timeline request**: Fetch the precomputed list of tweet IDs for this user -> fetch
full tweet content for those IDs (a separate content store, since the timeline list itself only needs IDs +
maybe a timestamp for ordering) -> merge in celebrity/high-follower-count followees' recent tweets pulled
live -> sort by recency (or a ranking score) -> paginate/return.

**Retweets and replies**: A retweet is best modeled as a reference to the original tweet ID (not a
duplicated copy of its content) — this keeps storage cost proportional to actual unique content, and means
an edit/delete of the original correctly propagates (conceptually) to every retweet referencing it. Replies
form a thread structure, typically modeled with a parent-tweet-ID pointer per tweet.

**Search and hashtags**: A live search/trending-topics feature is generally treated as a SEPARATE system
(an inverted-index-based search service, see [[design-search-autocomplete]]'s indexing ideas) fed
asynchronously from the same tweet-creation event stream, rather than something the timeline-serving path
itself needs to compute synchronously.`,

  diagram: `flowchart TB
    Tweet["New Tweet"] --> Persist[("Tweet Content Store")]
    Tweet -->|"follower count < threshold"| FanOut["Push tweet ID into\\neach follower's Timeline List"]
    Tweet -.->|"follower count >= threshold\\n(celebrity)"| Skip["Not pushed — pulled at read time"]
    FanOut --> TimelineStore[("Timeline Lists\\n(Redis: userId -> [tweetId...])")]
    Request["GET /home_timeline"] --> TimelineStore
    Request --> CelebrityPull["Pull celebrity followees' recent tweets live"]
    TimelineStore --> Merge["Merge + sort by recency"]
    CelebrityPull --> Merge
    Merge --> Persist`,

  examples: [
    {
      title: 'Bounded precomputed timeline list, capped and trimmed on every push',
      language: 'java',
      code: `class TimelineService {
    private static final int MAX_TIMELINE_SIZE = 800; // bounded — old tweets age out naturally

    void onNewTweet(String tweetId, String authorId) {
        tweetStore.save(tweetId, authorId); // durable content store, separate from timeline lists

        if (followerService.countFollowers(authorId) < CELEBRITY_THRESHOLD) {
            for (String followerId : followerService.getFollowerIds(authorId)) {
                // LPUSH + LTRIM: push to front, then cap length — O(1) amortized per follower
                timelineStore.pushAndTrim(followerId, tweetId, MAX_TIMELINE_SIZE);
            }
        }
        // celebrity tweets are intentionally NOT pushed — pulled live in getHomeTimeline()
    }

    List<Tweet> getHomeTimeline(String userId, int page) {
        List<String> pushedIds = timelineStore.getPage(userId, page); // precomputed, fast
        List<String> celebrityFollowees = followerService.getCelebrityFolloweeIds(userId);
        List<Tweet> celebrityTweets = tweetStore.getRecentByAuthors(celebrityFollowees);

        List<Tweet> merged = new ArrayList<>(tweetStore.getByIds(pushedIds));
        merged.addAll(celebrityTweets);
        merged.sort(Comparator.comparing(Tweet::getCreatedAt).reversed());
        return merged;
    }
}`,
      explanation:
        'Capping each timeline list at a fixed size (MAX_TIMELINE_SIZE) bounds storage cost per user regardless of how many tweets their followees ever post in total — only the most recent ones need to stay precomputed, since nobody scrolls back 10,000 tweets in a home timeline.',
    },
  ],

  productionExample: `This hybrid fan-out pattern (push for the common case, pull-and-merge for extreme
outliers) is one of the most reusable ideas in distributed systems design — it applies anywhere one write
can have a wildly uneven "blast radius" across readers, from social feeds to notification systems to
any one-to-many event distribution problem with a long-tailed audience-size distribution.`,

  commonMistakes: [
    'Computing a user\'s home timeline via a live JOIN/query across tweets and followers tables on every page load instead of maintaining precomputed timeline lists.',
    'Using pure fan-out-on-write for all accounts, causing a write-amplification blowup for high-follower accounts.',
    'Storing full tweet content duplicated inside every follower\'s timeline list instead of just tweet IDs referencing a separate content store.',
    'Not bounding the precomputed timeline list length, letting per-user storage grow unboundedly over time.',
    'Modeling retweets as full content copies instead of references to the original tweet ID.',
  ],

  bestPractices: [
    'Maintain a bounded, precomputed timeline list (tweet IDs) per user in a fast key-value store, populated by fan-out-on-write.',
    'Use the same hybrid fan-out strategy as any high-skew feed system: push for normal accounts, pull-and-merge for accounts above a follower threshold.',
    'Store tweet content separately from timeline lists — timeline lists hold IDs, not duplicated content.',
    'Model retweets as references to the original tweet ID, not content copies.',
    'Treat search/trending-topics as a separate system fed asynchronously, not computed synchronously in the timeline read path.',
  ],

  tradeoffs: [
    'Precomputed timeline lists (fast reads, storage cost per user, write amplification for popular accounts) vs live query-time computation (no precomputation storage, but expensive/slow reads at any real scale).',
    'Retweet-as-reference (storage-efficient, requires a join/lookup to render) vs retweet-as-copy (renders standalone, but duplicates storage and complicates edits/deletes of the original).',
  ],

  interviewQuestions: [
    {
      question: 'Design the home timeline feature for a Twitter-like system. How do you avoid both slow reads and a write-amplification problem for high-follower accounts?',
      answer: `I\'d maintain a precomputed, bounded-length timeline list (just tweet IDs, capped at a few
hundred entries) per user in a fast key-value store like Redis — this is populated via fan-out-on-write: when
a user tweets, their tweet ID is pushed onto every follower\'s timeline list. This keeps home-timeline reads
fast, since it\'s just a list lookup plus fetching tweet content for those IDs from a separate content
store, rather than a live join across tweets and followers tables. To avoid the write-amplification problem
for accounts with tens of millions of followers, I\'d apply a follower-count threshold: accounts below it use
the push-based fan-out-on-write path as described, but accounts above it are excluded from the push entirely
— their tweets are instead pulled live and merged in at timeline-read time, since read-time fan-in for a
single high-follower account is far cheaper than write-time fan-out to all of their followers.`,
      followUps: [
        'How would you model retweets so that editing or deleting the original tweet is handled correctly?',
        'How would you extend this design to support a ranked (not purely chronological) timeline?',
      ],
      companyTags: ['Amazon', 'Google', 'Uber'],
      difficulty: 'hard',
    },
  ],

  cheatSheet: `- Precomputed, bounded timeline lists (tweet IDs) per user in a fast KV store — not a live query.
- Hybrid fan-out: push (fan-out-on-write) for normal accounts, pull-and-merge for high-follower accounts.
- Timeline lists store tweet IDs, not content — content lives in a separate store.
- Cap timeline list length (e.g. ~800 entries) to bound per-user storage.
- Retweets = reference to original tweet ID, not a content copy.`,

  flashcards: [
    { front: 'Why maintain a precomputed timeline list instead of a live query for home timelines?', back: 'A live join across tweets and followers on every page load doesn\'t scale — a precomputed bounded list gives fast O(1)-ish reads.' },
    { front: 'What determines whether a tweet is pushed (fan-out-on-write) or pulled (fan-out-on-read)?', back: 'The author\'s follower count relative to a threshold — below it, push to every follower\'s timeline; above it (celebrity), pull live and merge at read time.' },
    { front: 'Why cap the precomputed timeline list length?', back: 'To bound per-user storage cost — nobody scrolls back thousands of tweets, so only recent entries need to stay precomputed.' },
  ],

  quiz: [
    {
      question: 'Why are timeline lists in this design capped at a fixed maximum length (e.g. ~800 entries) per user?',
      options: [
        'To improve tweet content quality',
        'To bound per-user storage cost, since only recent tweets are realistically viewed',
        'Because Redis cannot store more than 800 items',
        'To prevent celebrity accounts from tweeting',
      ],
      correctIndex: 1,
      explanation: 'Capping list length bounds storage growth per user — old entries age out since they\'re rarely scrolled back to anyway.',
    },
  ],

  revisionSummary: `Twitter's home timeline uses precomputed, bounded timeline lists (tweet IDs) per user,
populated via the same hybrid fan-out-on-write/fan-out-on-read pattern as other high-skew feed systems.
Tweet content is stored separately from timeline lists; retweets reference the original rather than copying it.`,

  relatedTopics: ['design-instagram', 'message-queues', 'sharding-and-replication'],

  externalResources: [
    { title: 'Timelines at Scale (Twitter Engineering)', url: 'https://www.infoq.com/presentations/Twitter-Timeline-Scalability/', source: 'InfoQ', description: "A well-known talk from Twitter's own engineers on exactly this fan-out and timeline-storage design." },
  ],
};
