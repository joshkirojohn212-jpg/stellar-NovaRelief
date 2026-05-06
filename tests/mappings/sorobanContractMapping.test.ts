/**
 * Tests for Soroban Contract Mapping
 */

import {
  mapSorobanEventToAuditLog,
  mapSorobanEventToFinancialTransaction,
  mapSorobanEventsBatch,
  RawSorobanEvent,
} from '../../src/mappings/sorobanContractMapping';

describe('sorobanContractMapping', () => {
  const mockEvent: RawSorobanEvent = {
    id: 'event-123',
    type: 'transfer',
    ledger: 1000,
    ledgerCloseTime: 1704067200,
    contractId: 'CAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABSC4',
    topic: ['AAAADwAAAAV0cmFuc2Zlcg=='],
    value: {
      type: 'object',
      value: {
        from: 'GBRPYHIL2CI3WHZDTOOQFC6EB4CGQG4GGVQ5GGVQ5GGVQ5GGVQ5GGVQ',
        to: 'GCZXWWXUOEAEWVTIVLWDAPOLXFSP6BZSNELLKAO7ZBLON5VNYPVBAFH',
        asset: 'USDC',
        amount: '1000000000',
      },
    },
    inSuccessfulContractInvocation: true,
  };

  describe('mapSorobanEventToAuditLog', () => {
    it('should map a Soroban event to an AuditLog', () => {
      const result = mapSorobanEventToAuditLog(mockEvent);

      expect(result.contractId).toBe(mockEvent.contractId);
      expect(result.eventType).toBe('transfer');
      expect(result.ledgerSequence).toBe(1000);
      expect(result.severity).toBe('info');
      expect(result.eventData.topic).toEqual(mockEvent.topic);
    });

    it('should set severity to warning for failed invocations', () => {
      const failedEvent = { ...mockEvent, inSuccessfulContractInvocation: false };
      const result = mapSorobanEventToAuditLog(failedEvent);

      expect(result.severity).toBe('warning');
    });

    it('should convert ledger close time correctly', () => {
      const result = mapSorobanEventToAuditLog(mockEvent);
      const expectedTime = new Date(mockEvent.ledgerCloseTime * 1000);

      expect(result.ledgerCloseTime.getTime()).toBe(expectedTime.getTime());
    });
  });

  describe('mapSorobanEventToFinancialTransaction', () => {
    it('should map a transfer event to a FinancialTransaction', () => {
      const result = mapSorobanEventToFinancialTransaction(
        mockEvent,
        'tx-hash-123',
        'GBRPYHIL2CI3WHZDTOOQFC6EB4CGQG4GGVQ5GGVQ5GGVQ5GGVQ5GGVQ',
      );

      expect(result).not.toBeNull();
      expect(result?.transactionHash).toBe('tx-hash-123');
      expect(result?.transactionType).toBe('transfer');
      expect(result?.assetCode).toBe('USDC');
      expect(result?.status).toBe('success');
    });

    it('should return null for non-financial events', () => {
      const nonFinancialEvent = { ...mockEvent, type: 'custom_event' };
      const result = mapSorobanEventToFinancialTransaction(
        nonFinancialEvent,
        'tx-hash-123',
        'GBRPYHIL2CI3WHZDTOOQFC6EB4CGQG4GGVQ5GGVQ5GGVQ5GGVQ5GGVQ',
      );

      expect(result).toBeNull();
    });

    it('should set status to failed for unsuccessful invocations', () => {
      const failedEvent = { ...mockEvent, inSuccessfulContractInvocation: false };
      const result = mapSorobanEventToFinancialTransaction(
        failedEvent,
        'tx-hash-123',
        'GBRPYHIL2CI3WHZDTOOQFC6EB4CGQG4GGVQ5GGVQ5GGVQ5GGVQ5GGVQ',
      );

      expect(result?.status).toBe('failed');
    });
  });

  describe('mapSorobanEventsBatch', () => {
    it('should map multiple events correctly', () => {
      const events = [mockEvent, { ...mockEvent, id: 'event-124', type: 'swap' }];

      const result = mapSorobanEventsBatch(
        events,
        'tx-hash-123',
        'GBRPYHIL2CI3WHZDTOOQFC6EB4CGQG4GGVQ5GGVQ5GGVQ5GGVQ5GGVQ',
      );

      expect(result.auditLogs).toHaveLength(2);
      expect(result.financialTransactions).toHaveLength(2);
    });

    it('should handle mixed event types', () => {
      const events = [
        mockEvent,
        { ...mockEvent, id: 'event-124', type: 'unknown_event' },
      ];

      const result = mapSorobanEventsBatch(
        events,
        'tx-hash-123',
        'GBRPYHIL2CI3WHZDTOOQFC6EB4CGQG4GGVQ5GGVQ5GGVQ5GGVQ5GGVQ',
      );

      expect(result.auditLogs).toHaveLength(2);
      expect(result.financialTransactions).toHaveLength(1);
    });
  });
});
