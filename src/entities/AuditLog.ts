/**
 * AuditLog Entity
 * Represents contract events and state changes
 */

export interface AuditLog {
  id: string;
  contractId: string;
  eventType: string;
  eventData: Record<string, unknown>;
  ledgerSequence: number;
  ledgerCloseTime: Date;
  sourceAccount?: string;
  severity: 'info' | 'warning' | 'critical';
  metadata?: Record<string, unknown>;
  createdAt: Date;
}

export interface CreateAuditLogDTO {
  contractId: string;
  eventType: string;
  eventData: Record<string, unknown>;
  ledgerSequence: number;
  ledgerCloseTime: Date;
  sourceAccount?: string;
  severity?: AuditLog['severity'];
  metadata?: Record<string, unknown>;
}
