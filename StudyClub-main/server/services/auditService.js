import { db } from '../config/db.js'
import crypto from 'node:crypto'

/**
 * Record an immutable security/admin audit log entry.
 */
export function recordAuditLog({
  action,
  performedBy = 'system',
  performedById = null,
  targetUser = null,
  targetResource = null,
  status = 'success',
  description
}) {
  const id = `log-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`
  const timestamp = new Date().toISOString()

  db.prepare(`
    INSERT INTO audit_logs (
      id, action, performed_by, performed_by_id,
      target_user, target_resource, status, description, timestamp
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    action,
    performedBy,
    performedById,
    targetUser,
    targetResource,
    status,
    description,
    timestamp
  )

  return {
    id,
    action,
    performedBy,
    performedById,
    targetUser,
    targetResource,
    status,
    description,
    timestamp
  }
}
