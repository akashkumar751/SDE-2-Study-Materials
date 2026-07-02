import type { Topic } from '@/types/content';

export const designVideoStreaming: Topic = {
  slug: 'design-video-streaming',
  title: 'Design: YouTube (Video Streaming)',
  category: 'system-design',
  subcategory: 'System Design',
  difficulty: 'advanced',
  estimatedReadMinutes: 22,
  tags: ['system-design', 'hld', 'video', 'cdn', 'transcoding'],
  companies: ['Amazon', 'Google', 'Microsoft', 'Uber'],
  frequentlyAsked: true,

  overview: `Video streaming design is dominated by ONE core insight that most candidates miss initially:
you never stream a single video file — you transcode into multiple resolutions/bitrates and chunk them, so
the player can adapt to each viewer's actual network conditions in real time. Everything else (upload
pipeline, CDN, metadata) is comparatively standard.`,

  theory: `**Why not just serve the raw uploaded file**: A single fixed-bitrate file forces every viewer to
either buffer constantly (network too slow for the bitrate) or waste bandwidth on unnecessary quality (network
faster than needed). Real streaming systems solve this with Adaptive Bitrate Streaming (ABR): the source
video is transcoded into MULTIPLE resolution/bitrate variants (e.g. 240p/480p/720p/1080p/4K), each chunked
into short segments (typically 2-10 seconds), and the player dynamically switches between variants
mid-playback based on measured network throughput — protocols like HLS (HTTP Live Streaming) and MPEG-DASH
standardize this chunk-and-manifest approach.

**Upload and transcoding pipeline**: Client uploads the raw video to blob storage -> an async transcoding
pipeline (often a queue-driven worker fleet, since transcoding is CPU/GPU-intensive and can take much longer
than the upload itself) generates all resolution variants and chunks them -> a manifest file (the HLS/DASH
"playlist") listing all available variants and their chunk URLs is generated -> once transcoding completes,
the video becomes available for playback. This pipeline is asynchronous and can take minutes for a long
video — the upload API returns immediately with a "processing" status, not a synchronous wait.

**CDN as the dominant cost/scale factor**: The overwhelming majority of video-serving traffic is CDN-cached
chunk delivery, not origin traffic — video chunks are immutable once transcoded, making them maximally
cache-friendly (identical to Instagram's media-caching argument in [[design-instagram]], but at a much larger
data volume). CDN edge selection (routing a viewer to their geographically nearest edge server) is the
primary lever for both latency and origin-bandwidth cost reduction at this scale.

**Metadata and search remain a "normal" scaling problem**: Video metadata (title, description, view count,
likes) lives in a conventional database, separately from the actual video bytes/chunks — same
metadata/blob-storage separation principle as photo-sharing systems, just applied to a much larger blob.

**View count and engagement metrics at scale**: A naive "increment a counter on every view" write pattern
doesn't scale for viral videos — production systems typically batch/buffer view events (e.g. via a message
queue, see [[message-queues]]) and periodically flush aggregated counts, rather than hitting the database
with a write on every single playback start.`,

  diagram: `flowchart TB
    Upload["Client Upload"] --> RawBlob[("Raw Video Blob Storage")]
    RawBlob --> Queue["Transcoding Job Queue"]
    Queue --> Workers["Transcoding Worker Fleet\\n(generates 240p...4K variants, chunked)"]
    Workers --> ChunkStore[("Chunked Variant Storage")]
    Workers --> Manifest["Manifest (HLS/DASH playlist)"]
    ChunkStore --> CDN["CDN Edge Servers"]
    Player["Video Player"] -->|"measures throughput,\\nswitches variant"| CDN
    Player -->|"fetches manifest first"| Manifest`,

  examples: [
    {
      title: 'Adaptive bitrate selection logic on the client (simplified)',
      language: 'java',
      code: `class AdaptiveBitratePlayer {
    private final List<VideoVariant> variants; // sorted ascending by bitrate
    private double estimatedBandwidthBps;

    void onChunkDownloaded(long chunkBytes, long downloadTimeMs) {
        double instantThroughput = (chunkBytes * 8.0) / (downloadTimeMs / 1000.0);
        // exponential moving average smooths out noisy single-chunk measurements
        estimatedBandwidthBps = 0.8 * estimatedBandwidthBps + 0.2 * instantThroughput;
    }

    VideoVariant selectNextVariant() {
        VideoVariant best = variants.get(0); // fall back to lowest quality
        for (VideoVariant variant : variants) {
            // pick the highest-bitrate variant our estimated bandwidth can sustain,
            // with headroom (0.8x) so playback doesn't stall right at the edge of capacity
            if (variant.getBitrate() <= estimatedBandwidthBps * 0.8) {
                best = variant;
            } else {
                break; // variants are sorted ascending, so nothing further would qualify either
            }
        }
        return best;
    }
}
// Each chunk's actual download speed becomes the signal for choosing the NEXT
// chunk's quality — the player continuously adapts rather than committing to one bitrate upfront.`,
      explanation:
        'The 0.8x headroom factor is deliberate: picking a variant that exactly matches current bandwidth leaves zero margin for network variance, causing frequent rebuffering — leaving headroom trades a small amount of achievable quality for much smoother playback.',
    },
  ],

  productionExample: `The chunk-and-adapt architecture here is exactly what HLS/DASH standardize in
production, and the same "buffer/batch high-frequency events instead of writing on every single one"
principle for view-count tracking applies broadly to any high-volume metrics/analytics pipeline (e.g.
ad-impression counting, API-call metering) that would otherwise overwhelm a database with per-event writes.`,

  commonMistakes: [
    'Serving a single fixed-bitrate video file instead of adaptive bitrate streaming with multiple variants.',
    'Making video upload synchronously wait for transcoding to complete before returning a response.',
    'Storing video bytes in the same database as metadata instead of blob/chunk storage with a manifest.',
    'Incrementing a view-count database row on every single playback start instead of batching/buffering high-frequency events.',
    'Not accounting for CDN edge routing, sending most traffic to origin storage unnecessarily at scale.',
  ],

  bestPractices: [
    'Transcode into multiple resolution/bitrate variants, chunked, with an HLS/DASH-style manifest.',
    'Make the transcoding pipeline fully asynchronous — return a "processing" status immediately, notify/poll on completion.',
    'Route viewers to their nearest CDN edge server for chunk delivery, minimizing origin traffic.',
    'Batch/buffer high-frequency events like view counts rather than writing to the database per-event.',
    'Keep metadata in a conventional database, fully separate from chunked video blob storage.',
  ],

  tradeoffs: [
    'Adaptive bitrate streaming (smooth playback across varying network conditions, significant transcoding storage/compute cost) vs single fixed-bitrate file (much simpler pipeline, poor experience for viewers with variable or slow connections).',
    'Synchronous transcoding-before-availability (simpler state model) vs asynchronous with "processing" status (better perceived responsiveness, requires status tracking/notification).',
  ],

  interviewQuestions: [
    {
      question: 'Why does a video streaming service transcode uploaded videos into multiple versions instead of just serving the original file?',
      answer: `Serving a single fixed-bitrate file forces every viewer onto the same quality/bandwidth
tradeoff regardless of their actual network conditions — a viewer on a fast connection wastes potential
quality, while a viewer on a slow connection experiences constant buffering. Instead, the video is
transcoded into multiple resolution/bitrate variants (e.g. 240p through 4K) and chunked into short segments,
with a manifest file (following HLS or MPEG-DASH) listing all variants and their chunk locations. The video
player continuously measures its own actual download throughput as it plays and dynamically requests the
next chunk from whichever variant its current bandwidth can sustain — typically with some safety margin
below the estimated bandwidth to avoid rebuffering from network variance. This adaptive approach means the
same underlying video serves every viewer at close to their best sustainable quality, rather than committing
to one bitrate for everyone.`,
      followUps: [
        'How would you design the transcoding pipeline so it doesn\'t become a bottleneck for a very long or high-resolution video upload?',
        'How would you scale view-count tracking for a video that suddenly goes viral?',
      ],
      companyTags: ['Amazon', 'Google', 'Microsoft'],
      difficulty: 'hard',
    },
  ],

  cheatSheet: `- Adaptive bitrate streaming: transcode into multiple resolution/bitrate variants, chunked (HLS/DASH).
- Player measures its own download throughput per chunk and picks the next chunk's variant accordingly (with headroom).
- Upload -> async transcoding pipeline -> manifest generation -> CDN-cached chunk delivery.
- Batch/buffer view-count and engagement events instead of writing to DB per event.
- CDN edge routing is the dominant cost/latency lever at video-streaming scale.`,

  flashcards: [
    { front: 'What is adaptive bitrate streaming, and why is it necessary?', back: 'Serving multiple resolution/bitrate variants of the same video, chunked, so the player can switch based on real-time network conditions — avoiding buffering or wasted bandwidth from a single fixed bitrate.' },
    { front: 'Why is video upload processed asynchronously rather than synchronously?', back: 'Transcoding into multiple variants is CPU/GPU-intensive and can take much longer than the upload itself — the API returns immediately with a "processing" status.' },
    { front: 'Why not increment a view-count DB row on every single playback?', back: 'That write pattern doesn\'t scale for viral videos — production systems batch/buffer high-frequency events and flush aggregated counts periodically instead.' },
  ],

  quiz: [
    {
      question: 'What determines which video quality variant a player requests next in adaptive bitrate streaming?',
      options: [
        'A fixed setting chosen once at the start of playback',
        'The player\'s own measured download throughput for recent chunks, with some safety margin',
        'The video\'s total file size',
        'Random selection',
      ],
      correctIndex: 1,
      explanation: 'The player continuously measures actual chunk download speed and selects the highest-quality variant its current bandwidth (with headroom) can sustain.',
    },
  ],

  revisionSummary: `Video streaming's core insight is adaptive bitrate streaming: transcode into multiple
chunked resolution/bitrate variants (HLS/DASH), with the player dynamically switching based on measured
throughput. Upload/transcoding is fully asynchronous; CDN edge caching dominates serving cost at scale.`,

  relatedTopics: ['design-instagram', 'message-queues', 'caching-strategies'],

  externalResources: [
    { title: 'MDN: Adaptive Bitrate Streaming', url: 'https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Streaming/Adaptive_Bitrate_Streaming', source: 'MDN Web Docs', description: 'A clear technical explanation of HLS/DASH and the adaptive bitrate mechanism this design is built on.' },
  ],
};
