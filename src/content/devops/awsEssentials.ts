import type { Topic } from '@/types/content';

export const awsEssentials: Topic = {
  slug: 'aws-essentials',
  title: 'AWS Essentials',
  category: 'devops-cloud',
  subcategory: 'DevOps & Cloud',
  difficulty: 'intermediate',
  estimatedReadMinutes: 20,
  tags: ['aws', 'cloud', 's3', 'ec2', 'rds'],
  companies: ['Amazon', 'Flipkart', 'PhonePe', 'Razorpay'],
  frequentlyAsked: true,

  overview: `Most SDE-2 backend roles at product companies run on AWS in some form, and interviewers expect
working knowledge of the core services (compute, storage, networking, managed databases) plus judgment
about when to use a managed service vs self-hosting. Deep AWS trivia is less important than understanding
the shared responsibility model and making sound service-selection trade-offs.`,

  theory: `**Shared responsibility model**: AWS secures "the cloud" (physical infrastructure, hypervisor,
managed service internals); you secure "in the cloud" (your data, IAM configuration, network rules,
OS-level patching for anything you manage yourself like EC2). Misunderstanding this boundary is a common
source of real security incidents — e.g. an open S3 bucket is a customer-side misconfiguration, not an AWS
failure.

**Compute options**: EC2 (raw virtual machines — full control, full operational responsibility), ECS/EKS
(container orchestration — ECS is AWS-native and simpler, EKS is managed Kubernetes for teams standardized
on K8s), Lambda (serverless functions — no server management at all, pay per invocation, but cold starts
and execution time limits constrain use cases to event-driven/bursty workloads rather than long-running
processes).

**S3 (Simple Storage Service)**: Object storage (not a filesystem or database) — durable (11 nines
designed durability via redundancy across multiple facilities), highly available, and used for anything
from static assets to data lake storage to backups. Storage classes (Standard, Infrequent Access, Glacier)
trade retrieval speed/cost for storage cost, letting you tier data by access frequency.

**RDS vs DynamoDB**: RDS is managed relational databases (MySQL/Postgres/etc.) — AWS handles patching,
backups, and failover, but you keep relational modeling and SQL. DynamoDB is a managed NoSQL key-value/
document store, designed for single-digit-millisecond latency at massive scale with a very different data
modeling approach (design around your access patterns upfront, since it doesn't support flexible ad-hoc
queries/joins the way SQL does).

**VPC (Virtual Private Cloud)**: Your isolated network within AWS — subnets (public, with a route to an
Internet Gateway; private, without one, for resources that shouldn't be directly internet-reachable),
security groups (stateful, instance-level firewall rules), and NACLs (stateless, subnet-level rules) control
traffic flow. A typical pattern: public subnet for load balancers/NAT gateways, private subnet for
application servers and databases, with a NAT Gateway letting private-subnet resources reach the internet
outbound (e.g. for external API calls) without being directly reachable inbound.

**IAM (Identity and Access Management)**: Least-privilege access control via policies attached to users/
roles/groups. IAM Roles (rather than long-lived access keys) are the standard way to grant an EC2
instance/Lambda/ECS task the specific permissions it needs, since roles provide short-lived, automatically
rotated credentials instead of a static key that could leak.

**Auto Scaling and Load Balancing**: An Application Load Balancer distributes incoming traffic across
multiple instances/targets and health-checks them; an Auto Scaling Group adjusts the number of running
instances based on demand (CPU utilization, request count, or scheduled scaling), working together to
handle variable load without manual intervention.`,

  diagram: `flowchart TB
    Internet((Internet)) --> ALB["Application Load Balancer\\n(public subnet)"]
    ALB --> ASG["Auto Scaling Group\\n(EC2 instances, private subnet)"]
    ASG --> RDS[("RDS\\n(private subnet)")]
    ASG --> S3[("S3\\n(object storage)")]
    ASG -.outbound only.-> NAT["NAT Gateway\\n(public subnet)"]
    NAT --> Internet`,

  examples: [
    {
      title: 'IAM role for an EC2 instance (least-privilege, no static keys)',
      language: 'json',
      code: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:PutObject"],
      "Resource": "arn:aws:s3:::my-app-uploads/*"
    }
  ]
}
// Attached to an IAM Role assumed by the EC2 instance — no access keys stored on the
// instance itself, and permissions are scoped to exactly this one bucket/action set.`,
    },
  ],

  productionExample: `Migrating an internal batch job's file storage from local EC2 instance disks to
S3 removed a single point of failure (an instance disk failure previously meant data loss) and decoupled
storage from compute lifecycle — instances could now be replaced/scaled without any data migration concern,
since the data lived in S3 independent of any specific instance.`,

  commonMistakes: [
    'Storing long-lived IAM access keys on an EC2 instance instead of using an IAM Role.',
    'Making an S3 bucket public without a genuine need, exposing data due to a misconfigured bucket policy.',
    'Choosing DynamoDB without designing data access patterns upfront, then struggling because it doesn\'t support ad-hoc relational queries.',
    'Placing databases or application servers directly in a public subnet when they don\'t need direct internet reachability.',
    'Not tagging/organizing resources, making cost attribution and cleanup difficult at scale.',
  ],

  bestPractices: [
    'Use IAM Roles (not static access keys) for any AWS resource that needs to call other AWS services.',
    'Keep databases and application servers in private subnets; only load balancers/NAT gateways in public subnets.',
    'Apply least-privilege IAM policies scoped to exactly the resources/actions needed.',
    'Choose managed services (RDS, managed Kafka/MSK) over self-hosted equivalents unless you have a specific reason requiring full control.',
    'Use Auto Scaling Groups + Application Load Balancers for any variable-load service instead of statically-sized fixed capacity.',
  ],

  tradeoffs: [
    'EC2 (full control, full operational burden) vs Lambda (zero server management, but cold starts and execution time limits).',
    'RDS/relational (flexible queries, familiar modeling) vs DynamoDB (massive scale, single-digit-ms latency, but requires upfront access-pattern-driven modeling).',
    'Managed services (less operational burden, less customization) vs self-hosted (full control, more operational responsibility).',
  ],

  security: `Follow least-privilege IAM policies strictly. Never commit access keys to source control —
use roles or a secrets manager. Enable S3 bucket encryption and block public access by default unless a
bucket genuinely needs to be public. Use security groups as the primary instance-level firewall and keep
them as tightly scoped as possible.`,

  interviewQuestions: [
    {
      question: 'Explain the AWS shared responsibility model and give a concrete example of a security incident that falls on the customer\'s side.',
      answer: `AWS is responsible for the security OF the cloud — physical data center security, hardware,
the hypervisor layer, and (for managed services) the internals of the service itself. The customer is
responsible for security IN the cloud — how they configure IAM, network rules, encryption, and manage
anything they control directly (like patching an EC2 instance\'s OS). A classic example on the customer side:
a publicly-readable S3 bucket containing sensitive data — this happens because of a bucket policy/ACL
misconfiguration made by the customer, not a failure of S3\'s own infrastructure security.`,
      followUps: ['How does this responsibility split change between EC2 (IaaS) and a fully managed service like RDS or Lambda?'],
      companyTags: ['Amazon', 'Flipkart', 'PhonePe'],
      difficulty: 'medium',
    },
    {
      question: 'When would you choose DynamoDB over RDS for a new service, and what do you need to get right upfront?',
      answer: `DynamoDB when you need very low, predictable latency at massive scale, and your access
patterns are known and relatively fixed (e.g. "get user by ID," "get orders by user ID sorted by date") —
it excels at that but doesn\'t support flexible ad-hoc queries or joins the way SQL does. You have to design
your table\'s partition/sort keys around your actual access patterns UPFRONT, since restructuring later
(unlike adding an index in a relational DB somewhat flexibly) is much more disruptive. If your access
patterns are still evolving, or you need complex relational queries/joins/transactions across many entities,
RDS is usually the safer, more flexible choice.`,
      companyTags: ['Amazon', 'Flipkart'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- Shared responsibility: AWS secures the cloud infrastructure; you secure your config/data/IAM/OS patching.
- EC2 (full control) < ECS/EKS (container orchestration) < Lambda (serverless, no server mgmt, but limits).
- S3: durable object storage, tiered storage classes. RDS: managed relational. DynamoDB: managed NoSQL, model around access patterns upfront.
- VPC: public subnet (internet-facing) vs private subnet (no direct inbound) + NAT Gateway for outbound-only.
- IAM Roles > static access keys for granting AWS resources permissions.`,

  flashcards: [
    { front: 'What does the shared responsibility model split?', back: 'AWS secures the cloud infrastructure; the customer secures their configuration, data, IAM, and (for IaaS) OS-level patching.' },
    { front: 'Why prefer IAM Roles over access keys for an EC2 instance?', back: 'Roles provide short-lived, automatically-rotated credentials instead of a static key that could leak.' },
    { front: 'Public vs private subnet?', back: 'Public: has a route to an Internet Gateway (directly reachable). Private: no direct inbound route — outbound via NAT Gateway if needed.' },
  ],

  quiz: [
    {
      question: 'A publicly-readable S3 bucket leaks sensitive data. Under the shared responsibility model, whose fault is this?',
      options: ['AWS\'s — S3\'s infrastructure failed', 'The customer\'s — a bucket policy misconfiguration', 'Neither — this can\'t happen', 'It depends on the AWS region'],
      correctIndex: 1,
      explanation: 'Bucket access configuration is squarely the customer\'s responsibility under the shared responsibility model.',
    },
  ],

  revisionSummary: `AWS secures the cloud; you secure your configuration and data within it. Choose
compute (EC2/ECS/EKS/Lambda) based on control vs operational-burden trade-offs. Use IAM Roles over static
keys, and keep databases/app servers in private subnets behind a load balancer.`,

  relatedTopics: ['docker', 'kubernetes', 'scalability'],

  externalResources: [
    {
      title: 'AWS Well-Architected Framework',
      url: 'https://aws.amazon.com/architecture/well-architected/',
      source: 'AWS',
      description: "AWS's own framework for evaluating architectures across security, reliability, and cost.",
    },
    {
      title: 'AWS Shared Responsibility Model',
      url: 'https://aws.amazon.com/compliance/shared-responsibility-model/',
      source: 'AWS',
      description: 'Official explanation of exactly where AWS\'s responsibility ends and yours begins.',
    },
  ],
};
