import type { Topic } from '@/types/content';

export const designParkingLot: Topic = {
  slug: 'design-parking-lot',
  title: 'Design: Parking Lot',
  category: 'lld-machine-coding',
  subcategory: 'LLD & Machine Coding',
  difficulty: 'intermediate',
  estimatedReadMinutes: 16,
  tags: ['lld', 'machine-coding', 'oop-design'],
  companies: ['Amazon', 'Microsoft', 'Flipkart'],
  frequentlyAsked: true,

  overview: `Parking Lot is the canonical LLD/machine-coding question — small enough to fully implement
in 45-60 minutes, but rich enough to test class design, OOP principles applied in practice, and handling
of edge cases (no available spot, different vehicle sizes) that reveal design maturity.`,

  theory: `**Requirements clarification first**: Multiple floors, multiple spot types (compact, large,
handicapped, motorcycle), multiple entry/exit points, ticket-based entry with fee calculation on exit. Get
this scoped explicitly before designing — LLD interviews penalize jumping to code before requirements are
clear.

**Core entities**: ParkingLot (top-level, owns floors), Floor (owns spots), ParkingSpot (abstract, with
subtypes or a spot-type enum + size), Vehicle (abstract, with subtypes: Car, Motorcycle, Truck), Ticket
(entry time, assigned spot, vehicle), Payment (fee calculation, transaction).

**Key design decisions**:
- **Spot assignment strategy**: Encapsulate as a Strategy (see [[behavioral-patterns]]) so the assignment
  algorithm (nearest-available, by floor, by size-fit) can vary without changing ParkingLot's core logic.
- **Vehicle-to-spot compatibility**: A motorcycle can fit in a compact/large spot but a truck can't fit in a
  compact one — model this with a method like spot.canFitVehicle(vehicle) rather than scattered
  conditionals throughout the codebase.
- **Fee calculation**: Different vehicle types and durations have different rates — a Strategy pattern
  again, so adding a new pricing model doesn't require modifying existing pricing logic (Open/Closed
  Principle).
- **Concurrency**: Multiple entry points assigning spots concurrently must not double-assign the same
  spot — the same class of problem as [[design-bookmyshow]]'s seat-booking concurrency, solved the same
  way: an atomic "claim" operation (synchronized method, or a DB-level constraint if persisted) rather than
  a check-then-act race.

**Extensibility as the real test**: The interviewer will almost always ask "now add electric vehicle
charging spots" or "add a different pricing model" mid-interview — a design where ParkingSpot/Vehicle/
PricingStrategy are proper abstractions (not hardcoded if/else chains) handles this with a new
subclass/implementation, not a rewrite.`,

  diagram: `flowchart TB
    ParkingLot["ParkingLot"] --> Floor1["Floor 1"]
    ParkingLot --> Floor2["Floor 2"]
    Floor1 --> Spot1["ParkingSpot\\n(COMPACT)"]
    Floor1 --> Spot2["ParkingSpot\\n(LARGE)"]
    Vehicle["Vehicle (Car/Motorcycle/Truck)"] -.assigned via.-> Strategy["SpotAssignmentStrategy"]
    Strategy --> Spot1
    Ticket["Ticket"] --> Vehicle
    Ticket --> Spot1
    Ticket --> PricingStrategy["PricingStrategy"]`,

  examples: [
    {
      title: 'Core class design with strategy-based spot assignment and pricing',
      language: 'java',
      code: `enum SpotType { MOTORCYCLE, COMPACT, LARGE }

abstract class Vehicle {
    abstract SpotType requiredSpotType();
}
class Car extends Vehicle { SpotType requiredSpotType() { return SpotType.COMPACT; } }
class Truck extends Vehicle { SpotType requiredSpotType() { return SpotType.LARGE; } }

class ParkingSpot {
    private final SpotType type;
    private boolean occupied;

    synchronized boolean tryOccupy() { // atomic claim, prevents double-assignment
        if (occupied) return false;
        occupied = true;
        return true;
    }
}

interface SpotAssignmentStrategy {
    Optional<ParkingSpot> findSpot(List<ParkingSpot> spots, Vehicle vehicle);
}

class NearestAvailableStrategy implements SpotAssignmentStrategy {
    public Optional<ParkingSpot> findSpot(List<ParkingSpot> spots, Vehicle vehicle) {
        return spots.stream()
            .filter(s -> s.getType() == vehicle.requiredSpotType())
            .filter(ParkingSpot::tryOccupy)
            .findFirst();
    }
}

interface PricingStrategy {
    BigDecimal calculateFee(Duration parkedDuration, SpotType type);
}`,
    },
  ],

  productionExample: `The real value of this exercise isn't the parking lot itself — it's demonstrating
the exact same "configurable strategy, not hardcoded conditionals" design instinct used in production in
[[rm-web-portal]]'s rule-based RM assignment engine: both problems are "assign entity X to resource Y under
some selectable policy," solved with the same Strategy-pattern shape.`,

  commonMistakes: [
    'Jumping straight to code without clarifying requirements (floors? spot types? multiple entry points?) first.',
    'Hardcoding spot-assignment or pricing logic with if/else chains instead of Strategy, making the inevitable "add a new pricing model" follow-up painful.',
    'Not handling the "no available spot" case at all.',
    'Missing the concurrency angle entirely — most interviewers will ask about concurrent spot assignment as a follow-up even if not required upfront.',
    'Over-engineering with excessive abstraction for requirements that were never asked for.',
  ],

  bestPractices: [
    'Clarify requirements explicitly before writing any code.',
    'Model vehicle-spot compatibility and pricing as pluggable strategies from the start, anticipating the "add a new type/policy" follow-up.',
    'Make spot occupation an atomic operation to prevent double-assignment under concurrency.',
    'Keep the class design driven by actual stated requirements — don\'t add abstractions for hypothetical future needs not asked for.',
  ],

  tradeoffs: [
    'More upfront abstraction (Strategy for assignment/pricing) — easier to extend later, more classes upfront vs a simpler hardcoded version — faster to write initially, harder to extend when asked.',
  ],

  interviewQuestions: [
    {
      question: 'Design the class structure for a parking lot system supporting multiple floors, spot types, and vehicle types. How would you handle adding a new pricing model later without modifying existing code?',
      answer: `Core entities: ParkingLot owns Floors, each Floor owns ParkingSpots (typed by size:
motorcycle/compact/large), Vehicle is abstracted with subtypes declaring their required spot type, and a
Ticket ties a Vehicle to an assigned ParkingSpot with entry time. For pricing, I\'d use a Strategy pattern
(a PricingStrategy interface with a calculateFee method) rather than hardcoding fee logic — adding a new
pricing model (e.g. a weekend discount rate) then means adding a new implementation of PricingStrategy,
with zero changes to existing pricing classes or the core booking flow, directly following the Open/Closed
Principle.`,
      followUps: [
        'How would you prevent two vehicles from being assigned the same spot concurrently?',
        'How would you extend this design to support electric vehicle charging spots?',
      ],
      companyTags: ['Amazon', 'Microsoft', 'Flipkart'],
      difficulty: 'medium',
    },
  ],

  cheatSheet: `- Clarify requirements first: floors, spot types, entry/exit points, fee model.
- Core entities: ParkingLot -> Floor -> ParkingSpot; Vehicle (abstract) -> Car/Motorcycle/Truck; Ticket; Payment.
- Use Strategy for spot assignment AND pricing — anticipates the inevitable "add a new policy" follow-up.
- Make spot occupation atomic (synchronized / DB constraint) to prevent concurrent double-assignment.`,

  flashcards: [
    { front: 'Why use Strategy for spot assignment and pricing in a parking lot design?', back: 'So new assignment/pricing policies can be added without modifying existing code (Open/Closed Principle) — anticipates common follow-up questions.' },
    { front: 'How do you prevent two vehicles being assigned the same spot concurrently?', back: 'Make spot occupation an atomic "claim" operation (synchronized method or DB constraint), not a check-then-act race.' },
  ],

  quiz: [
    {
      question: 'Why model vehicle-to-spot compatibility with a method like spot.canFitVehicle(vehicle) rather than scattered if/else checks?',
      options: [
        'It runs faster',
        'It centralizes the compatibility logic, making it easier to extend for new vehicle/spot types',
        'It\'s required by Java syntax',
        'There is no real benefit',
      ],
      correctIndex: 1,
      explanation: 'Centralizing compatibility logic in one place (rather than scattered conditionals) makes the system easier to extend and reason about.',
    },
  ],

  revisionSummary: `Clarify requirements first. Use Strategy for spot assignment and pricing to anticipate
extension follow-ups. Make spot occupation atomic to prevent concurrent double-assignment — the same
concurrency pattern as real booking systems.`,

  relatedTopics: ['behavioral-patterns', 'oop-principles', 'design-splitwise'],

  externalResources: [
    { title: 'Strategy Design Pattern', url: 'https://refactoring.guru/design-patterns/strategy', source: 'Refactoring Guru', description: 'The pattern underlying this design\'s spot-assignment and pricing abstractions.' },
  ],
};
