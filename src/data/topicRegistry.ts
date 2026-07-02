import type { Topic } from '@/types/content';
import { javaFundamentals } from '@/content/java/javaFundamentals';
import { java21Features } from '@/content/java/java21Features';
import { jvmInternals } from '@/content/java/jvmInternals';
import { garbageCollection } from '@/content/java/garbageCollection';
import { collectionsFramework } from '@/content/java/collectionsFramework';
import { streamsAndLambdas } from '@/content/java/streamsAndLambdas';
import { generics } from '@/content/java/generics';
import { multithreadingAndConcurrency } from '@/content/java/multithreadingAndConcurrency';
import { cachingStrategies } from '@/content/systemDesign/cachingStrategies';
import { springBootCore } from '@/content/spring/springBootCore';
import { springSecurity } from '@/content/spring/springSecurity';
import { jwtAndOauth } from '@/content/spring/jwtAndOauth';
import { restApiDesign } from '@/content/spring/restApiDesign';
import { microservicesFundamentals } from '@/content/microservices/microservicesFundamentals';
import { kafkaDeepDive } from '@/content/microservices/kafkaDeepDive';
import { redisCaching } from '@/content/microservices/redisCaching';
import { eventDrivenArchitecture } from '@/content/microservices/eventDrivenArchitecture';
import { sqlFundamentals } from '@/content/databases/sqlFundamentals';
import { mysqlDeepDive } from '@/content/databases/mysqlDeepDive';
import { queryOptimization } from '@/content/databases/queryOptimization';
import { elasticsearch } from '@/content/databases/elasticsearch';
import { docker } from '@/content/devops/docker';
import { kubernetes } from '@/content/devops/kubernetes';
import { awsEssentials } from '@/content/devops/awsEssentials';
import { linux } from '@/content/devops/linux';
import { gitAndGithub } from '@/content/devops/gitAndGithub';
import { ciCd } from '@/content/devops/ciCd';
import { oopPrinciples } from '@/content/designPatterns/oopPrinciples';
import { creationalPatterns } from '@/content/designPatterns/creationalPatterns';
import { structuralPatterns } from '@/content/designPatterns/structuralPatterns';
import { behavioralPatterns } from '@/content/designPatterns/behavioralPatterns';
import { capacityEstimation } from '@/content/systemDesign/capacityEstimation';
import { shardingAndReplication } from '@/content/systemDesign/shardingAndReplication';
import { capAndPacelc } from '@/content/systemDesign/capAndPacelc';
import { messageQueues } from '@/content/systemDesign/messageQueues';
import { rateLimiter } from '@/content/systemDesign/rateLimiter';
import { designTinyurl } from '@/content/systemDesign/designTinyurl';
import { designWhatsapp } from '@/content/systemDesign/designWhatsapp';
import { designBookmyshow } from '@/content/systemDesign/designBookmyshow';
import { designNotificationService } from '@/content/systemDesign/designNotificationService';
import { designInstagram } from '@/content/systemDesign/designInstagram';
import { designVideoStreaming } from '@/content/systemDesign/designVideoStreaming';
import { designTwitterFeed } from '@/content/systemDesign/designTwitterFeed';
import { designDistributedCache } from '@/content/systemDesign/designDistributedCache';
import { designSearchAutocomplete } from '@/content/systemDesign/designSearchAutocomplete';
import { designWebCrawler } from '@/content/systemDesign/designWebCrawler';
import { designUber } from '@/content/systemDesign/designUber';
import { designParkingLot } from '@/content/lld/designParkingLot';
import { designSplitwise } from '@/content/lld/designSplitwise';
import { designRateLimiterLld } from '@/content/lld/designRateLimiterLld';
import { designLruCache } from '@/content/lld/designLruCache';
import { designElevatorSystem } from '@/content/lld/designElevatorSystem';
import { designVendingMachine } from '@/content/lld/designVendingMachine';
import { designChessGame } from '@/content/lld/designChessGame';
import { designTicTacToe } from '@/content/lld/designTicTacToe';
import { designLibraryManagement } from '@/content/lld/designLibraryManagement';
import { arraysAndStrings } from '@/content/dsa/arraysAndStrings';
import { hashmapPatterns } from '@/content/dsa/hashmapPatterns';
import { twoPointerSlidingWindow } from '@/content/dsa/twoPointerSlidingWindow';
import { stacksQueuesDeque } from '@/content/dsa/stacksQueuesDeque';
import { heapsPriorityQueue } from '@/content/dsa/heapsPriorityQueue';
import { binarySearch } from '@/content/dsa/binarySearch';
import { treesAndBst } from '@/content/dsa/treesAndBst';
import { tries } from '@/content/dsa/tries';
import { graphsDfsBfs } from '@/content/dsa/graphsDfsBfs';
import { topologicalSort } from '@/content/dsa/topologicalSort';
import { shortestPath } from '@/content/dsa/shortestPath';
import { unionFind } from '@/content/dsa/unionFind';
import { segmentFenwickTree } from '@/content/dsa/segmentFenwickTree';
import { greedy } from '@/content/dsa/greedy';
import { backtracking } from '@/content/dsa/backtracking';
import { dynamicProgramming } from '@/content/dsa/dynamicProgramming';
import { bitManipulation } from '@/content/dsa/bitManipulation';
import { intervals } from '@/content/dsa/intervals';
import { mathAndGeometry } from '@/content/dsa/mathAndGeometry';
import { productionDebugging } from '@/content/production/productionDebugging';
import { performanceOptimization } from '@/content/production/performanceOptimization';
import { scalability } from '@/content/production/scalability';
import { security } from '@/content/production/security';
import { observabilityMonitoring } from '@/content/production/observabilityMonitoring';
import { logging } from '@/content/production/logging';
import { testingStrategy } from '@/content/production/testingStrategy';
import { llmFundamentals } from '@/content/ai/llmFundamentals';
import { embeddingsVectorDb } from '@/content/ai/embeddingsVectorDb';
import { rag } from '@/content/ai/rag';
import { mcp } from '@/content/ai/mcp';
import { aiAgents } from '@/content/ai/aiAgents';
import { promptEngineering } from '@/content/ai/promptEngineering';
import { industryTrends2026 } from '@/content/ai/industryTrends2026';
import { behavioralQuestions } from '@/content/behavioral/behavioralQuestions';
import { hrRound } from '@/content/behavioral/hrRound';
import { salaryNegotiation } from '@/content/behavioral/salaryNegotiation';
import { resumeReview } from '@/content/behavioral/resumeReview';
import { companyGoogle } from '@/content/companies/companyGoogle';
import { companyAmazon } from '@/content/companies/companyAmazon';
import { companyMicrosoft } from '@/content/companies/companyMicrosoft';
import { companyUber } from '@/content/companies/companyUber';
import { companyAtlassian } from '@/content/companies/companyAtlassian';
import { companyFlipkart } from '@/content/companies/companyFlipkart';
import { companyPhonepe } from '@/content/companies/companyPhonepe';
import { companyRazorpay } from '@/content/companies/companyRazorpay';
import { companyCred } from '@/content/companies/companyCred';
import { mockJavaSpring } from '@/content/mockInterviews/mockJavaSpring';
import { mockSystemDesign } from '@/content/mockInterviews/mockSystemDesign';
import { mockDsa } from '@/content/mockInterviews/mockDsa';
import { mockBehavioral } from '@/content/mockInterviews/mockBehavioral';
import { mockResumeBased } from '@/content/mockInterviews/mockResumeBased';
import { revision1Day } from '@/content/revision/revision1Day';
import { revision7Day } from '@/content/revision/revision7Day';
import { revision30Day } from '@/content/revision/revision30Day';
import { revision90Day } from '@/content/revision/revision90Day';
import { interviewTomorrowMode } from '@/content/revision/interviewTomorrowMode';
import { cheatSheets } from '@/content/revision/cheatSheets';

export const TOPICS: Topic[] = [
  javaFundamentals,
  java21Features,
  jvmInternals,
  garbageCollection,
  collectionsFramework,
  streamsAndLambdas,
  generics,
  multithreadingAndConcurrency,
  cachingStrategies,
  springBootCore,
  springSecurity,
  jwtAndOauth,
  restApiDesign,
  microservicesFundamentals,
  kafkaDeepDive,
  redisCaching,
  eventDrivenArchitecture,
  sqlFundamentals,
  mysqlDeepDive,
  queryOptimization,
  elasticsearch,
  docker,
  kubernetes,
  awsEssentials,
  linux,
  gitAndGithub,
  ciCd,
  oopPrinciples,
  creationalPatterns,
  structuralPatterns,
  behavioralPatterns,
  capacityEstimation,
  shardingAndReplication,
  capAndPacelc,
  messageQueues,
  rateLimiter,
  designTinyurl,
  designWhatsapp,
  designBookmyshow,
  designNotificationService,
  designInstagram,
  designVideoStreaming,
  designTwitterFeed,
  designDistributedCache,
  designSearchAutocomplete,
  designWebCrawler,
  designUber,
  designParkingLot,
  designSplitwise,
  designRateLimiterLld,
  designLruCache,
  designElevatorSystem,
  designVendingMachine,
  designChessGame,
  designTicTacToe,
  designLibraryManagement,
  arraysAndStrings,
  hashmapPatterns,
  twoPointerSlidingWindow,
  stacksQueuesDeque,
  heapsPriorityQueue,
  binarySearch,
  treesAndBst,
  tries,
  graphsDfsBfs,
  topologicalSort,
  shortestPath,
  unionFind,
  segmentFenwickTree,
  greedy,
  backtracking,
  dynamicProgramming,
  bitManipulation,
  intervals,
  mathAndGeometry,
  productionDebugging,
  performanceOptimization,
  scalability,
  security,
  observabilityMonitoring,
  logging,
  testingStrategy,
  llmFundamentals,
  embeddingsVectorDb,
  rag,
  mcp,
  aiAgents,
  promptEngineering,
  industryTrends2026,
  behavioralQuestions,
  hrRound,
  salaryNegotiation,
  resumeReview,
  companyGoogle,
  companyAmazon,
  companyMicrosoft,
  companyUber,
  companyAtlassian,
  companyFlipkart,
  companyPhonepe,
  companyRazorpay,
  companyCred,
  mockJavaSpring,
  mockSystemDesign,
  mockDsa,
  mockBehavioral,
  mockResumeBased,
  revision1Day,
  revision7Day,
  revision30Day,
  revision90Day,
  interviewTomorrowMode,
  cheatSheets,
];

export const TOPIC_BY_SLUG: Record<string, Topic> = Object.fromEntries(
  TOPICS.map((t) => [t.slug, t]),
);

export function getTopic(slug: string): Topic | undefined {
  return TOPIC_BY_SLUG[slug];
}
