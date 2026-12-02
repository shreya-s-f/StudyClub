/**
 * Strip sensitive fields (password_hash, etc.) before returning user objects.
 */
export function sanitizeUser(row) {
  if (!row) return null
  let subjects = []
  try {
    subjects = typeof row.subjects === 'string' ? JSON.parse(row.subjects) : (row.subjects || [])
  } catch {
    subjects = []
  }

  return {
    id: row.id,
    name: row.name,
    username: row.username,
    email: row.email,
    role: row.role,
    isPrimaryAdmin: Boolean(row.is_primary_admin),
    major: row.major,
    department: row.department,
    avatar: row.avatar,
    avatarRing: row.avatar_ring || undefined,
    bannerStyle: row.banner_style || undefined,
    subjects,
    bio: row.bio,
    streak: row.streak ?? 1,
    totalHours: row.total_hours ?? 0,
    pomodoros: row.pomodoros ?? 0,
    level: row.level ?? 1,
    xp: row.xp ?? 150,
    status: row.status || 'active',
    suspensionReason: row.suspension_reason || null,
    lastLoginAt: row.last_login_at || null,
    created_at: row.created_at,
    updated_at: row.updated_at
  }
}
