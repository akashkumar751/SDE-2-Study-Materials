import type { Topic } from '@/types/content';

export const designWhatsapp: Topic = {
  slug: 'design-whatsapp',
  title: 'Design: WhatsApp',
  category: 'system-design',
  subcategory: 'System Design',
  difficulty: 'advanced',
  estimatedReadMinutes: 22,
  tags: ['system-design', 'hld', 'chat', 'websockets'],
  companies: ['Amazon', 'Uber', 'Google', 'Microsoft'],
  frequentlyAsked: true,

  overview: `Designing a chat system is one of the highest-signal system design questions because it
touches nearly every distributed systems concept at once: persistent connections, message ordering and
delivery guarantees, offline delivery, and horizontal scaling of stateful connections — a genuinely
different challenge from a typical stateless request-response API.`,

  theory: `**Why not plain HTTP request-response**: Chat needs the server to push messages to a recipient
in near-real-time, which a stateless request-response model can't do — you need persistent connections
(WebSockets) or long-polling, where the server holds an open connection per online user and can push
immediately.

**Connection management at scale**: Each online user holds an open connection to some specific server
instance — this is inherently stateful (unlike stateless REST APIs), so a message headed to a user must be
routed to whichever specific server instance currently holds that user's connection. This is typically
solved with a connection registry (e.g. in Redis: userId -> serverId mapping) that any server can consult to
find where to forward a message.

**Message delivery flow**: Sender's client -> Sender's connected server -> message persisted to a durable
store (so it's never lost even if delivery is delayed) -> connection registry lookup for the recipient's
server -> forwarded to that server -> pushed to recipient if online, or queued for delivery when they
reconnect (offline message queue) -> delivery/read receipts flow back similarly.

**Message ordering**: Messages within a single conversation need to display in a consistent order across
both participants' devices — typically achieved with a per-conversation sequence number (not just a
timestamp, since clock skew across servers/devices makes pure timestamp ordering unreliable) assigned by
the server handling that conversation's writes.

**Delivery guarantees and receipts**: "Sent" (server received it from sender), "Delivered" (recipient's
device received it), "Read" (recipient opened/viewed it) are three distinct guarantees requiring
acknowledgment at each stage — the client must retry sending if it doesn't get a "sent" ack, and the
message must be durably stored before that ack is given, so an ack failure doesn't silently lose a message.

**End-to-end encryption**: Messages are encrypted on the sender's device and only decryptable by the
recipient's device (the server never has the plaintext or the decryption keys) — implemented via a key
exchange protocol (e.g. Signal Protocol) establishing a shared secret per conversation, refreshed
periodically (forward secrecy) so a single compromised key doesn't expose the entire conversation history.

**Group chats**: A message to a group must fan out to every member's connection/offline-queue — for very
large groups, this fan-out can become the bottleneck, sometimes handled by treating group messages as a
separate distribution mechanism (fan-out-on-write for small/medium groups, a hybrid fan-out-on-read approach
for very large ones) rather than a naive per-member loop at any scale.`,

  diagram: `flowchart TB
    SenderApp["Sender's App"] -->|WebSocket| ServerA["Chat Server A"]
    ServerA --> Persist[("Message Store\\n(durable)")]
    ServerA --> Registry[("Connection Registry\\nuserId -> serverId (Redis)")]
    Registry -->|"recipient is on Server B"| ServerB["Chat Server B"]
    ServerA -.forward.-> ServerB
    ServerB -->|WebSocket, if online| RecipientApp["Recipient's App"]
    ServerB -.->|"if offline"| OfflineQueue[("Offline Message Queue")]`,

  examples: [
    {
      title: 'Connection registry lookup for routing a message to the right server',
      language: 'java',
      code: `void sendMessage(String senderId, String recipientId, Message message) {
    messageStore.persist(message); // durable first, so an ack failure never loses it

    String recipientServerId = connectionRegistry.get(recipientId); // Redis lookup
    if (recipientServerId != null) {
        interServerBus.forward(recipientServerId, recipientId, message); // recipient is online somewhere
    } else {
        offlineQueue.enqueue(recipientId, message); // delivered on next reconnect
    }
    ackToSender(senderId, message.getId()); // "sent" receipt
}`,
    },
  ],

  productionExample: `The core architectural challenge that distinguishes chat from a typical stateless
API is exactly the connection-registry routing problem above: because a user's live connection lives on one
specific server instance among many, any horizontally-scaled chat system needs this kind of routing layer —
without it, horizontal scaling breaks the ability to deliver messages to users connected to a different
instance than the sender.`,

  commonMistakes: [
    'Treating chat as a stateless REST design problem and missing the connection-routing challenge entirely.',
    'Using pure timestamps for message ordering instead of a per-conversation sequence number, causing inconsistent ordering under clock skew.',
    'Not persisting a message durably before acknowledging "sent" to the sender, risking silent message loss.',
    'Naively fanning out very large group messages per-member without considering the fan-out cost at scale.',
    'Forgetting offline delivery entirely — assuming the recipient is always connected.',
  ],

  bestPractices: [
    'Use a connection registry (userId -> serverId) to route messages to whichever server holds the recipient\'s live connection.',
    'Persist messages durably before acknowledging "sent" to the sender.',
    'Use per-conversation sequence numbers, not raw timestamps, for consistent message ordering.',
    'Maintain an offline message queue for delivery on reconnect.',
    'Design group message fan-out with large-group scale in mind (hybrid fan-out-on-write/read), not a naive per-member loop.',
  ],

  tradeoffs: [
    'WebSockets (true real-time push, stateful connection management complexity) vs long-polling (simpler infra, higher latency/overhead per message).',
    'Fan-out-on-write for group messages (fast reads, expensive at very large group sizes) vs fan-out-on-read (cheaper writes, more expensive/complex reads).',
  ],

  interviewQuestions: [
    {
      question: 'A user sends a message to someone connected to a different server instance in a horizontally-scaled chat system. How does the message actually get delivered?',
      answer: `The sender\'s server first persists the message durably (so it\'s never lost even before
delivery completes), then consults a connection registry — typically Redis, mapping userId to the specific
server instance holding that user\'s live connection — to find where the recipient is actually connected.
If found, the message is forwarded server-to-server (via an internal bus/RPC) to that instance, which then
pushes it to the recipient over their open WebSocket connection. If the recipient isn\'t currently connected
anywhere, the message goes to an offline queue and is delivered on their next reconnect. This routing layer
is the key architectural piece that makes chat fundamentally different from scaling a stateless REST API.`,
      followUps: [
        'How would you handle the connection registry entry becoming stale (e.g. a server crashes without cleanly deregistering its connections)?',
        'How would you design read receipts on top of this delivery flow?',
      ],
      companyTags: ['Amazon', 'Uber', 'Google'],
      difficulty: 'hard',
    },
  ],

  cheatSheet: `- Chat needs persistent connections (WebSockets), not stateless request-response.
- Connection registry (userId -> serverId in Redis) routes messages to the right server instance.
- Persist messages durably BEFORE acking "sent" to the sender.
- Use per-conversation sequence numbers for consistent ordering, not raw timestamps.
- Offline queue for delivery on reconnect. Fan-out strategy matters for large group chats.`,

  flashcards: [
    { front: 'Why can\'t chat be built as a purely stateless REST API?', back: 'Recipients need messages pushed to them in near-real-time, requiring persistent connections (WebSockets), which are inherently stateful.' },
    { front: 'What routes a message to a recipient connected on a different server instance?', back: 'A connection registry (e.g. Redis mapping userId -> serverId) that any server can consult.' },
    { front: 'Why use per-conversation sequence numbers instead of timestamps for ordering?', back: 'Clock skew across servers/devices makes pure timestamp ordering unreliable; a server-assigned sequence number is consistent.' },
  ],

  quiz: [
    {
      question: 'In a horizontally-scaled chat system, what solves the problem of routing a message to a recipient connected on a different server instance?',
      options: ['A load balancer alone', 'A connection registry mapping users to their current server', 'Round-robin DNS', 'Sticky sessions on the client'],
      correctIndex: 1,
      explanation: 'A connection registry lets any server instance look up which specific instance currently holds a given user\'s live connection.',
    },
  ],

  revisionSummary: `Chat requires persistent connections and a connection registry to route messages
across server instances. Persist before acking "sent." Use sequence numbers for ordering, not timestamps.
Plan for offline delivery and large-group fan-out from the start.`,

  relatedTopics: ['message-queues', 'sharding-and-replication', 'design-notification-service'],

  externalResources: [
    {
      title: 'The WhatsApp Architecture Facebook Bought For $19 Billion',
      url: 'https://highscalability.com/the-whatsapp-architecture-facebook-bought-for-19-billion/',
      source: 'High Scalability',
      description: "A classic write-up of WhatsApp's real architecture at massive scale.",
    },
  ],
};
