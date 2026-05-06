/**
 * FinancialTransaction Entity
 * Represents a financial transaction on the Stellar network
 */

export interface FinancialTransaction {
  id: string;
  transactionHash: string;
  sourceAccount: string;
  destinationAccount?: string;
  assetCode: string;
  assetIssuer?: string;
  amount: number;
  transactionType: 'transfer' | 'swap' | 'payment' | 'contract_invoke';
  ledgerSequence: number;
  ledgerCloseTime: Date;
  status: 'success' | 'failed' | 'pending';
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateFinancialTransactionDTO {
  transactionHash: string;
  sourceAccount: string;
  destinationAccount?: string;
  assetCode: string;
  assetIssuer?: string;
  amount: number;
  transactionType: FinancialTransaction['transactionType'];
  ledgerSequence: number;
  ledgerCloseTime: Date;
  status?: FinancialTransaction['status'];
  metadata?: Record<string, unknown>;
}
