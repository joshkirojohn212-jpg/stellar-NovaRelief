/**
 * Network configurations for Stellar/Soroban
 */

export interface NetworkConfig {
  name: string;
  networkPassphrase: string;
  rpcUrl: string;
  coreUrl: string;
  horizonUrl: string;
}

export const NETWORKS: Record<string, NetworkConfig> = {
  testnet: {
    name: 'Testnet',
    networkPassphrase: 'Test SDF Network ; September 2015',
    rpcUrl: 'https://soroban-testnet.stellar.org',
    coreUrl: 'https://core-testnet.stellar.org',
    horizonUrl: 'https://horizon-testnet.stellar.org',
  },
  mainnet: {
    name: 'Mainnet',
    networkPassphrase: 'Public Global Stellar Network ; September 2015',
    rpcUrl: 'https://soroban-mainnet.stellar.org',
    coreUrl: 'https://core.stellar.org',
    horizonUrl: 'https://horizon.stellar.org',
  },
  futurenet: {
    name: 'Futurenet',
    networkPassphrase: 'Test SDF Future Network ; October 2022',
    rpcUrl: 'https://soroban-futurenet.stellar.org',
    coreUrl: 'https://core-futurenet.stellar.org',
    horizonUrl: 'https://horizon-futurenet.stellar.org',
  },
};

export function getNetworkConfig(network: string): NetworkConfig {
  const config = NETWORKS[network.toLowerCase()];
  if (!config) {
    throw new Error(`Unknown network: ${network}`);
  }
  return config;
}
