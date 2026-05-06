# stellar-NovaRelief

A high-performance indexer for auditing financial movements on the Stellar/Soroban network. Similar to The Graph, this project tracks asset transfers, liquidity pool swaps, and contract-specific events with a focus on data integrity and real-time indexing.

## Tech Stack

- **Runtime**: Node.js 18+
- **Language**: TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Stellar SDK**: @stellar/js-sdk
- **API**: GraphQL (Apollo Server)
- **Containerization**: Docker & Docker Compose
- **Testing**: Jest
- **Monitoring**: Pino (logging)

## Project Structure

```
stellar-NovaRelief/
├── src/
│   ├── mappings/          # Event handlers and data transformation
│   ├── schema/            # Database and GraphQL schemas
│   ├── ingestor/          # Stellar Core polling and RPC logic
│   ├── entities/          # Domain models
│   ├── repositories/      # Data access layer
│   ├── services/          # Business logic
│   ├── utils/             # Utilities and helpers
│   └── index.ts           # Application entry point
├── config/                # Network configurations
├── tests/                 # Unit and integration tests
├── prisma/                # Prisma schema and migrations
├── docker-compose.yml     # Local development environment
├── Dockerfile             # Production image
├── package.json
├── tsconfig.json
└── README.md
```

## Quick Start

### Prerequisites

- Node.js 18+
- Docker & Docker Compose
- PostgreSQL 14+ (or use Docker)

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/stellar-NovaRelief.git
cd stellar-NovaRelief

# Install dependencies
npm install

# Setup environment
cp .env.example .env

# Start PostgreSQL and services
docker-compose up -d

# Run migrations
npm run migrate

# Start the indexer
npm run dev
```

### Environment Variables

Create a `.env` file:

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/stellar_indexer

# Stellar Network
STELLAR_NETWORK=testnet
STELLAR_RPC_URL=https://soroban-testnet.stellar.org
STELLAR_CORE_URL=https://core-testnet.stellar.org

# Indexer
POLL_INTERVAL_MS=5000
BATCH_SIZE=100

# Server
PORT=4000
LOG_LEVEL=info
```

## Development

```bash
# Run in development mode with hot reload
npm run dev

# Run tests
npm run test

# Run linter
npm run lint

# Format code
npm run format

# Build for production
npm run build

# Start production server
npm start
```

## API

The indexer exposes a GraphQL API at `http://localhost:4000/graphql` with queries for:

- `financialTransactions`: Query asset transfers and swaps
- `auditLogs`: Query contract events and state changes
- `liquidityPools`: Query pool data and historical swaps

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines on adding new indexers, code standards, and PR processes.

## License

MIT
