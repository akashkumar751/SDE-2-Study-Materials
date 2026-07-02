import type { Topic } from '@/types/content';

export const springBootCore: Topic = {
  slug: 'spring-boot-core',
  title: 'Spring Boot Core',
  category: 'spring-ecosystem',
  subcategory: 'Spring Ecosystem',
  difficulty: 'intermediate',
  estimatedReadMinutes: 20,
  tags: ['spring', 'spring-boot', 'dependency-injection', 'ioc'],
  companies: ['Amazon', 'Flipkart', 'PhonePe', 'Razorpay', 'CRED'],
  frequentlyAsked: true,

  overview: `Spring Boot is the default way modern Java backend services get built, and almost every
SDE-2 Java interview assumes fluency with it. The interesting interview questions aren't "what annotation
does X" — they're about understanding what Spring actually does under the hood: IoC, bean lifecycle,
auto-configuration, and why certain things (like calling a method annotated with @Transactional from within
the same class) silently don't work the way people expect.`,

  theory: `**Inversion of Control (IoC) and Dependency Injection**: Instead of a class constructing its own
dependencies (tight coupling), Spring's IoC container constructs and wires dependencies for you, injecting
them via constructor (preferred — enables immutability and makes required dependencies explicit), setter, or
field injection. This decouples "what a class needs" from "how that thing gets created," which is what
makes unit testing with mocks straightforward.

**Bean lifecycle**: Instantiate → populate properties (dependency injection) → BeanNameAware/
BeanFactoryAware callbacks → BeanPostProcessor "before" hooks → @PostConstruct / InitializingBean → bean is
ready for use → (on shutdown) @PreDestroy / DisposableBean. Understanding this matters when debugging why an
injected dependency is null during a @PostConstruct method (it usually means you're relying on a
different bean's lifecycle order, which Spring doesn't guarantee within the same phase).

**Bean scopes**: singleton (default — one instance per Spring container, shared across all injections),
prototype (new instance per injection/lookup), request/session/application (web-aware scopes tied to the
HTTP request or session lifecycle).

**Auto-configuration**: Spring Boot's @EnableAutoConfiguration scans the classpath and conditionally
registers beans based on what's present (e.g. if spring-boot-starter-data-jpa and a DataSource are on the
classpath, it auto-configures a JPA EntityManagerFactory) — governed by @Conditional annotations
(@ConditionalOnClass, @ConditionalOnMissingBean, etc.), which is also why you can always override
auto-configured beans by defining your own with the same type.

**@Transactional pitfalls**: Spring's declarative transaction management works via a proxy wrapping your
bean. Calling a @Transactional method from another method in the SAME class bypasses the proxy entirely
(it's a direct Java method call, not a call through the Spring-managed proxy) — so the transaction
annotation is silently ignored. This is one of the most common real-world Spring bugs.

**Profiles and externalized configuration**: @Profile + application-{profile}.yml lets you vary bean
wiring and configuration per environment (dev/staging/prod) without code changes, following Spring's layered
property resolution (command-line args > environment variables > application-{profile}.yml >
application.yml > defaults).`,

  diagram: `flowchart TB
    Scan["Component scan\\n(@Component, @Service, @Repository, @Controller)"]
    AutoConfig["Auto-configuration\\n(@ConditionalOnClass / @ConditionalOnMissingBean)"]
    Container["IoC Container\\n(ApplicationContext)"]
    Scan --> Container
    AutoConfig --> Container
    Container -->|constructor injection| BeanA["Service Bean"]
    Container -->|constructor injection| BeanB["Repository Bean"]
    BeanA --> BeanB`,

  examples: [
    {
      title: 'Constructor injection (preferred over field injection)',
      language: 'java',
      code: `@Service
public class InvestmentService {
    private final InvestmentRepository repository;
    private final NotificationClient notificationClient;

    // No @Autowired needed on constructor since Spring 4.3 if there's only one constructor
    public InvestmentService(InvestmentRepository repository, NotificationClient notificationClient) {
        this.repository = repository;
        this.notificationClient = notificationClient;
    }
}
// Benefits over field injection: dependencies are immutable (final), required dependencies
// are explicit in the constructor signature, and the class is trivially unit-testable without
// needing a Spring context or reflection-based mocking.`,
    },
    {
      title: 'The @Transactional self-invocation bug',
      language: 'java',
      code: `@Service
public class PortfolioService {

    public void updatePortfolio(String userId) {
        // BUG: calling this.updateInternal() bypasses the Spring proxy entirely —
        // @Transactional on updateInternal() is silently ignored.
        updateInternal(userId);
    }

    @Transactional
    public void updateInternal(String userId) {
        // ... this "transactional" method may run WITHOUT a transaction
        // when called via updatePortfolio() above.
    }
}
// FIX: move updateInternal to a separate bean and call it through that bean's proxy,
// or restructure so the @Transactional method is the actual entry point called externally.`,
    },
  ],

  productionExample: `A production bug where investment updates and their audit-log writes weren't
rolling back together on failure was traced to exactly the self-invocation pitfall above — a public
@Transactional method was being called internally from another method on the same bean, silently running
outside any transaction. Splitting the transactional logic into a separate collaborator bean (so the call
went through the Spring proxy) fixed the atomicity guarantee.`,

  commonMistakes: [
    'Calling a @Transactional method from another method in the same class, expecting the proxy to intercept it (it doesn\'t).',
    'Using field injection (@Autowired on a field) instead of constructor injection, making the class harder to test and hiding required dependencies.',
    'Assuming singleton-scoped beans are automatically thread-safe just because there\'s only one instance — they still need internal synchronization if they hold mutable state.',
    'Not understanding auto-configuration order, then fighting it instead of using @ConditionalOnMissingBean to cleanly override a default.',
  ],

  bestPractices: [
    'Default to constructor injection for all required dependencies.',
    'Keep beans stateless where possible; if a singleton bean must hold mutable state, make it explicitly thread-safe.',
    'Use profiles and externalized YAML config instead of hardcoding environment-specific values.',
    'Split cross-cutting concerns (like @Transactional boundaries) into separate collaborator beans to avoid the self-invocation proxy trap.',
  ],

  tradeoffs: [
    'Constructor injection (safer, more testable, but more verbose for many dependencies) vs field injection (concise, but hides dependencies and complicates testing).',
    'Auto-configuration (fast to get started, less boilerplate) vs explicit bean configuration (more control, more visibility into what\'s actually wired).',
  ],

  debugging: `Enable --debug on startup to print the auto-configuration report showing which
auto-configurations were applied/skipped and why — invaluable when a bean you expect isn't being created
(or an unexpected one is). Use actuator\'s /beans endpoint to inspect the full bean graph in a running
application.`,

  interviewQuestions: [
    {
      question: 'Why does calling a @Transactional method from another method in the same class not work as expected?',
      answer: `Spring's declarative transaction management is implemented via a proxy (JDK dynamic proxy
or CGLIB) that wraps the actual bean. External callers invoke the method through this proxy, which starts/
commits/rolls back the transaction around the call. But a call from one method to another method on the
SAME instance is a plain Java method call — it never goes through the proxy, so the @Transactional
annotation on the internal method is completely bypassed, and the method runs without any transaction
management. The fix is to either call through a separate bean (so the proxy intercepts it) or restructure
so the transactional method is the actual externally-invoked entry point.`,
      followUps: [
        'How would you refactor the code from the example to fix this while keeping both methods on a related concern?',
        'Does this same proxy limitation apply to other Spring AOP-based features, like @Cacheable or @Async?',
      ],
      companyTags: ['Amazon', 'Flipkart', 'PhonePe', 'Razorpay'],
      difficulty: 'hard',
    },
    {
      question: 'Explain the difference between singleton and prototype bean scope, and when you\'d use prototype.',
      answer: `Singleton (the default) means Spring creates exactly one instance of the bean per container
and shares it everywhere it's injected — appropriate for stateless services. Prototype means Spring creates
a new instance every time the bean is requested/injected — appropriate for beans that hold per-use mutable
state that shouldn't be shared, though in practice this is fairly rare in typical Spring Boot apps since
most services are designed to be stateless singletons, with per-request state passed as method parameters
instead of held as bean fields.`,
      companyTags: ['Amazon', 'Microsoft'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- IoC: Spring constructs and wires dependencies for you — prefer constructor injection.
- Bean scopes: singleton (default, shared), prototype (new per lookup), request/session (web-scoped).
- @Transactional works via a proxy — self-invocation within the same class bypasses it silently.
- Auto-configuration is conditional (@ConditionalOnClass/@ConditionalOnMissingBean) — override by defining your own bean of the same type.
- Use --debug to print the auto-configuration report when a bean isn't wired as expected.`,

  flashcards: [
    { front: 'Why does self-invocation break @Transactional?', back: 'The annotation is enforced via a proxy; calling a method from within the same class bypasses the proxy entirely.' },
    { front: 'Singleton vs prototype scope?', back: 'Singleton: one shared instance per container (default). Prototype: new instance every injection/lookup.' },
    { front: 'Preferred injection style and why?', back: 'Constructor injection — makes dependencies immutable, explicit, and easy to unit test without a Spring context.' },
  ],

  quiz: [
    {
      question: 'A method A() calls method B() on the same class, where B() is annotated @Transactional. What happens?',
      options: [
        'B() runs in a new transaction as expected',
        'B() runs without transaction management because the call bypasses the Spring proxy',
        'A compile error occurs',
        'Spring automatically detects this and wraps the call correctly',
      ],
      correctIndex: 1,
      explanation: '@Transactional is enforced by a proxy around the bean; same-class method calls don\'t go through that proxy.',
    },
  ],

  revisionSummary: `Spring's IoC container wires dependencies for you — prefer constructor injection.
@Transactional (and other AOP-based annotations) work via proxies, so same-class self-invocation silently
bypasses them. Auto-configuration is conditional and always overridable with your own bean definition.`,

  relatedTopics: ['spring-security', 'rest-api-design', 'jwt-and-oauth'],

  externalResources: [
    {
      title: 'Spring Boot Reference Documentation',
      url: 'https://docs.spring.io/spring-boot/index.html',
      source: 'Spring',
      description: 'The official, comprehensive reference — start here for anything Spring Boot.',
    },
    {
      title: 'Spring Framework Core Technologies',
      url: 'https://docs.spring.io/spring-framework/reference/core.html',
      source: 'Spring',
      description: 'Deep dive into the IoC container, bean lifecycle, and dependency injection internals.',
    },
  ],
};
