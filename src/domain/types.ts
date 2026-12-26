/* Medallo City — Dominio y Contratos de Datos Los tipos derivan de los esquemas Zod (única fuente de contrato),
 * de modo que el contrato TypeScript y la validación en tiempo de carga no divergen. */

import type { z } from 'zod';
import type {
  WorldIdSchema,
  KernelIdSchema,
  KernelLayerSchema,
  NodeRecordSchema,
  RelationKindSchema,
  RelationRecordSchema,
  ClaimRecordSchema,
  SourceRecordSchema
} from './schemas';

export type WorldId = z.infer<typeof WorldIdSchema>;
export type KernelId = z.infer<typeof KernelIdSchema>;
export type KernelLayer = z.infer<typeof KernelLayerSchema>;
export type RelationKind = z.infer<typeof RelationKindSchema>;

export interface NodeRecord extends z.infer<typeof NodeRecordSchema> {}

export interface RelationRecord extends z.infer<typeof RelationRecordSchema> {}

export interface ClaimRecord extends z.infer<typeof ClaimRecordSchema> {}

export interface SourceRecord extends z.infer<typeof SourceRecordSchema> {}

export interface ValidationIssue {
  severity: 'error' | 'warning';
  code: string;
  message: string;
  entityId?: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
}
