/**
 * Environment configuration
 */

export interface AppConfig {
  database: {
    url: string;
  };
  stellar: {
    network: string;
    rpcUrl: string;
    coreUrl: string;
  };
  indexer: {
    pollIntervalMs: number;
    batchSize: number;
    maxRetries: number;
  };
  server: {
    port: number;
    logLevel: string;
  };
}

export function loadConfig(): AppConfig {
  const network = process.env.STELLAR_NETWORK || 'testnet';
  const rpcUrl = process.env.STELLAR_RPC_URL || 'https://soroban-testnet.stellar.org';
  const coreUrl = process.env.STELLAR_CORE_URL || 'https://core-testnet.stellar.org';

  return {
    database: {
      url: process.env.DATABASE_URL || 'postgresql://user:password@localhost:5432/stellar_indexer',
    },
    stellar: {
      network,
      rpcUrl,
      coreUrl,
    },
    indexer: {
      pollIntervalMs: parseInt(process.env.POLL_INTERVAL_MS || '5000', 10),
      batchSize: parseInt(process.env.BATCH_SIZE || '100', 10),
      maxRetries: parseInt(process.env.MAX_RETRIES || '3', 10),
    },
    server: {
      port: parseInt(process.env.PORT || '4000', 10),
      logLevel: process.env.LOG_LEVEL || 'info',
    },
  };
}
