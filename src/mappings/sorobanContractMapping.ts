/**
 * Soroban Contract Event Mapping
 * Transforms raw Soroban contract events into domain entities
 */

import { AuditLog, CreateAuditLogDTO } from '../entities/AuditLog';
import { FinancialTransaction, CreateFinancialTransactionDTO } from '../entities/FinancialTransaction';
import logger from '../utils/logger';

/**
 * Represents a raw Soroban contract event from the RPC
 */
export interface RawSorobanEvent {
  id: string;
  type: string;
  ledger: number;
  ledgerCloseTime: number;
  contractId: string;
  topic: string[];
  value: {
    type: string;
    value: unknown;
  };
  inSuccessfulContractInvocation: boolean;
}

/**
 * Maps a raw Soroban contract event to an AuditLog entity
 */
export function mapSorobanEventToAuditLog(event: RawSorobanEvent): CreateAuditLogDTO {
  try {
    const ledgerCloseTime = new Date(event.ledgerCloseTime * 1000);

    return {
      contractId: event.contractId,
      eventType: event.type,
      eventData: {
        topic: event.topic,
        value: event.value,
        inSuccessfulInvocation: event.inSuccessfulContractInvocation,
      },
      ledgerSequence: event.ledger,
      ledgerCloseTime,
      severity: event.inSuccessfulContractInvocation ? 'info' : 'warning',
      metadata: {
        rawEventId: event.id,
        eventType: event.type,
      },
    };
  } catch (error) {
    logger.error({ error, event }, 'Failed to map Soroban event to AuditLog');
    throw error;
  }
}

/**
 * Maps a Soroban contract event to a FinancialTransaction entity
 * Specifically for transfer and swap events
 */
export function mapSorobanEventToFinancialTransaction(
  event: RawSorobanEvent,
  transactionHash: string,
  sourceAccount: string,
): CreateFinancialTransactionDTO | null {
  try {
    // Only process transfer and swap events
    if (!['transfer', 'swap', 'payment'].includes(event.type)) {
      return null;
    }

    const eventData = event.value.value as Record<string, unknown>;
    const ledgerCloseTime = new Date(event.ledgerCloseTime * 1000);

    let transactionType: FinancialTransaction['transactionType'] = 'contract_invoke';
    if (event.type === 'transfer') {
      transactionType = 'transfer';
    } else if (event.type === 'swap') {
      transactionType = 'swap';
    } else if (event.type === 'payment') {
      transactionType = 'payment';
    }

    return {
      transactionHash,
      sourceAccount,
      destinationAccount: eventData.to as string | undefined,
      assetCode: (eventData.asset || 'UNKNOWN') as string,
      assetIssuer: eventData.issuer as string | undefined,
      amount: parseFloat((eventData.amount || '0') as string),
      transactionType,
      ledgerSequence: event.ledger,
      ledgerCloseTime,
      status: event.inSuccessfulContractInvocation ? 'success' : 'failed',
      metadata: {
        contractId: event.contractId,
        rawEventId: event.id,
        eventTopic: event.topic,
      },
    };
  } catch (error) {
    logger.error({ error, event }, 'Failed to map Soroban event to FinancialTransaction');
    return null;
  }
}

/**
 * Batch maps multiple Soroban events
 */
export function mapSorobanEventsBatch(
  events: RawSorobanEvent[],
  transactionHash: string,
  sourceAccount: string,
): {
  auditLogs: CreateAuditLogDTO[];
  financialTransactions: CreateFinancialTransactionDTO[];
} {
  const auditLogs: CreateAuditLogDTO[] = [];
  const financialTransactions: CreateFinancialTransactionDTO[] = [];

  for (const event of events) {
    // Always create audit log
    auditLogs.push(mapSorobanEventToAuditLog(event));

    // Create financial transaction if applicable
    const transaction = mapSorobanEventToFinancialTransaction(event, transactionHash, sourceAccount);
    if (transaction) {
      financialTransactions.push(transaction);
    }
  }

  return { auditLogs, financialTransactions };
}
