# Contributing to stellar-NovaRelief

Thank you for your interest in contributing to the stellar-NovaRelief indexer. This document provides guidelines for adding new indexers, code standards, and the PR process.

## Code Standards

### TypeScript

- Use strict mode: `"strict": true` in tsconfig.json
- Avoid `any` types; use generics or union types instead
- Use meaningful variable and function names
- Add JSDoc comments for public APIs

### Architecture

We follow Clean Architecture principles:

- **Entities**: Core domain models (immutable, business logic)
- **Use Cases**: Business logic orchestration
- **Interface Adapters**: Controllers, presenters, gateways
- **Frameworks & Drivers**: External libraries, databases, APIs

### File Organization

```
src/
├── entities/          # Domain models
├── repositories/      # Data access abstractions
├── services/          # Business logic
├── mappings/          # Event handlers
├── ingestor/          # Data ingestion
└── utils/             # Shared utilities
```

## Adding a New Indexer

### 1. Define the Entity

Create a new entity in `src/entities/`:

```typescript
// src/entities/MyContractEvent.ts
export interface MyContractEvent {
  id: string;
  contractId: string;
  eventType: string;
  data: Record<string, unknown>;
  ledgerSequence: number;
  timestamp: Date;
}
```

### 2. Create the Repository

Define data access in `src/repositories/`:

```typescript
// src/repositories/MyContractEventRepository.ts
export interface IMyContractEventRepository {
  save(event: MyContractEvent): Promise<void>;
  findById(id: string): Promise<MyContractEvent | null>;
}
```

### 3. Implement the Mapping

Create an event handler in `src/mappings/`:

```typescript
// src/mappings/myContractMapping.ts
import { ContractEvent } from '@stellar/js-sdk';
import { MyContractEvent } from '../entities/MyContractEvent';

export function mapContractEvent(event: ContractEvent): MyContractEvent {
  return {
    id: event.id,
    contractId: event.contractId,
    eventType: event.type,
    data: event.data,
    ledgerSequence: event.ledgerSequence,
    timestamp: new Date(event.timestamp),
  };
}
```

### 4. Add Service Logic

Create business logic in `src/services/`:

```typescript
// src/services/MyContractEventService.ts
export class MyContractEventService {
  constructor(private repository: IMyContractEventRepository) {}

  async processEvent(event: ContractEvent): Promise<void> {
    const mapped = mapContractEvent(event);
    await this.repository.save(mapped);
  }
}
```

### 5. Update Schema

Add to `prisma/schema.prisma`:

```prisma
model MyContractEvent {
  id            String   @id @default(cuid())
  contractId    String
  eventType     String
  data          Json
  ledgerSequence Int
  timestamp     DateTime
  createdAt     DateTime @default(now())

  @@index([contractId])
  @@index([timestamp])
}
```

### 6. Write Tests

Create tests in `tests/`:

```typescript
// tests/mappings/myContractMapping.test.ts
import { mapContractEvent } from '../../src/mappings/myContractMapping';

describe('myContractMapping', () => {
  it('should map contract event correctly', () => {
    const event = { /* mock event */ };
    const result = mapContractEvent(event);
    expect(result.contractId).toBeDefined();
  });
});
```

## Code Review Checklist

Before submitting a PR, ensure:

- [ ] Code follows TypeScript strict mode
- [ ] All functions have JSDoc comments
- [ ] Tests pass: `npm run test`
- [ ] Linter passes: `npm run lint`
- [ ] Code is formatted: `npm run format`
- [ ] No console.logs (use logger instead)
- [ ] Database migrations are included
- [ ] README updated if needed

## PR Process

1. **Fork** the repository
2. **Create a branch**: `git checkout -b feature/your-feature`
3. **Commit changes**: Use conventional commits (feat:, fix:, docs:, etc.)
4. **Push to fork**: `git push origin feature/your-feature`
5. **Open PR**: Include description, related issues, and testing notes
6. **Address feedback**: Respond to review comments
7. **Merge**: Maintainers will merge after approval

## Conventional Commits

Use the following format:

```
<type>(<scope>): <subject>

<body>

<footer>
```

Types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`

Example:
```
feat(mappings): add soroban contract event handler

Add support for parsing Soroban contract events and storing
them in the audit log table.

Closes #123
```

## Testing

- Write unit tests for all business logic
- Aim for >80% code coverage
- Use mocks for external dependencies
- Test edge cases and error scenarios

```bash
npm run test              # Run all tests
npm run test:watch       # Watch mode
npm run test:coverage    # Coverage report
```

## Questions?

Open an issue or reach out to the maintainers. We're here to help!
