/* Destino de los informes de auditoría. Por defecto cada corrida sobrescribe `tmp/audits/<PREFIJO>_ULTIMO.md`
 * (ignorado por Git). Los informes fechados anteriores no se tocan. */
import fs from 'node:fs';
import path from 'node:path';

export function auditReportPath(prefix: string, root = process.cwd()): string {
  const dated = process.env.AUDIT_FECHADO === '1';
  const dir = path.resolve(root, 'tmp/audits');
  fs.mkdirSync(dir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  return path.join(dir, dated ? `${prefix}_${stamp}.md` : `${prefix}_ULTIMO.md`);
}
