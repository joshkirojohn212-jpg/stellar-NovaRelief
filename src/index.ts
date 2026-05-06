/**
 * stellar-NovaRelief Indexer
 * Main application entry point
 */

import { PrismaClient } from '@prisma/client';
import express from 'express';
import { ApolloServer } from 'apollo-server-express';
import logger from './utils/logger';
import { loadConfig } from '../config/env';
import { getNetworkConfig } from '../config/networks';
import { StellarIngestor } from './ingestor/StellarIngestor';

const prisma = new PrismaClient();

/**
 * Initialize the application
 */
async function initializeApp(): Promise<void> {
  try {
    const config = loadConfig();
    const networkConfig = getNetworkConfig(config.stellar.network);

    logger.info(
      { network: config.stellar.network, port: config.server.port },
      'Initializing stellar-NovaRelief indexer',
    );

    // Initialize Express app
    const app = express();
    app.use(express.json());

    // Health check endpoint
    app.get('/health', (req, res) => {
      res.json({ status: 'ok', timestamp: new Date().toISOString() });
    });

    // Initialize Stellar Ingestor
    const ingestor = new StellarIngestor(
      config.stellar.rpcUrl,
      config.stellar.coreUrl,
    );

    // TODO: Initialize Apollo GraphQL Server
    // const server = new ApolloServer({
    //   typeDefs,
    //   resolvers,
    // });
    // await server.start();
    // server.applyMiddleware({ app });

    // Start the server
    app.listen(config.server.port, () => {
      logger.info(
        { port: config.server.port, network: networkConfig.name },
        'Server started successfully',
      );
    });

    // Start indexing loop
    startIndexingLoop(ingestor, config);
  } catch (error) {
    logger.error({ error }, 'Failed to initialize application');
    process.exit(1);
  }
}

/**
 * Main indexing loop
 */
async function startIndexingLoop(
  ingestor: StellarIngestor,
  config: ReturnType<typeof loadConfig>,
): Promise<void> {
  try {
    // Retrieve last processed ledger from database
    const indexerState = await prisma.indexerState.findUnique({
      where: { id: 'singleton' },
    });

    if (indexerState) {
      ingestor.setLastProcessedLedger(indexerState.lastProcessedLedger);
      logger.info(
        { lastLedger: indexerState.lastProcessedLedger },
        'Resuming from last processed ledger',
      );
    }

    // Start polling loop
    const pollInterval = setInterval(async () => {
      try {
        await processBatch(ingestor, config);
      } catch (error) {
        logger.error({ error }, 'Error in indexing loop');
      }
    }, config.indexer.pollIntervalMs);

    // Graceful shutdown
    process.on('SIGINT', async () => {
      logger.info('Shutting down gracefully...');
      clearInterval(pollInterval);
      await prisma.$disconnect();
      process.exit(0);
    });
  } catch (error) {
    logger.error({ error }, 'Failed to start indexing loop');
    process.exit(1);
  }
}

/**
 * Process a batch of ledgers
 */
async function processBatch(
  ingestor: StellarIngestor,
  config: ReturnType<typeof loadConfig>,
): Promise<void> {
  try {
    const ledgers = await ingestor.pollNextBatch(config.indexer.batchSize);

    if (ledgers.length === 0) {
      return;
    }

    logger.debug({ ledgerCount: ledgers.length }, 'Processing batch of ledgers');

    // TODO: Process each ledger
    // for (const ledger of ledgers) {
    //   const transactions = await ingestor.getTransactionsForLedger(ledger);
    //   const events = await ingestor.getContractEvents(ledger, ledger);
    //   // Map and store transactions and events
    // }

    // Update indexer state
    await prisma.indexerState.upsert({
      where: { id: 'singleton' },
      update: {
        lastProcessedLedger: ledgers[ledgers.length - 1],
        lastProcessedTimestamp: new Date(),
        status: 'idle',
      },
      create: {
        id: 'singleton',
        lastProcessedLedger: ledgers[ledgers.length - 1],
        lastProcessedTimestamp: new Date(),
        status: 'idle',
      },
    });

    logger.info({ ledgers: `${ledgers[0]}-${ledgers[ledgers.length - 1]}` }, 'Batch processed');
  } catch (error) {
    logger.error({ error }, 'Failed to process batch');

    // Update indexer state with error
    await prisma.indexerState.upsert({
      where: { id: 'singleton' },
      update: {
        status: 'error',
        errorMessage: error instanceof Error ? error.message : 'Unknown error',
      },
      create: {
        id: 'singleton',
        status: 'error',
        errorMessage: error instanceof Error ? error.message : 'Unknown error',
      },
    });
  }
}

// Start the application
initializeApp().catch((error) => {
  logger.error({ error }, 'Fatal error');
  process.exit(1);
});
