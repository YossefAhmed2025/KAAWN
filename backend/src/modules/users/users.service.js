import { prisma } from '../../config/database.js'
import { ApiError } from '../../shared/utils/ApiError.js'
import { getPaginationParams, publicUserSelect } from '../../shared/utils/helpers.js'
import { hashPassword, verifyPassword } from '../auth/auth.service.js'

/** A directory row: the public columns plus how many orders the user has placed. */

/** Returns a single user without the password hash. */
export async function getUserById(userId) {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: publicUserSelect,
  })
  if (!user) throw ApiError.notFound('User not found.')
  return user
}

/**
 * Updates the caller's own profile.
 *
 * Email and role are deliberately not updatable here: changing an email is an
 * identity change that needs a verification flow, and role changes are an
 * admin-only operation.
 */
export async function updateProfile(userId, { fullName, phone }) {
  const data = {}
  if (fullName !== undefined) data.fullName = fullName
  if (phone !== undefined) data.phone = phone
  if (Object.keys(data).length === 0) {
    throw ApiError.badRequest('Provide at least one field to update.')
  }
  return prisma.user.update({
    where: {
      id: userId,
    },
    data,
    select: publicUserSelect,
  })
}

/** Changes the caller's password after confirming the current one. */
export async function changePassword(userId, { currentPassword, newPassword }) {
  const record = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      id: true,
      password: true,
    },
  })
  if (!record) throw ApiError.notFound('User not found.')
  const matches = await verifyPassword(currentPassword, record.password)
  if (!matches) {
    throw ApiError.unauthorized('Your current password is incorrect.', [
      {
        field: 'currentPassword',
        message: 'Incorrect password',
      },
    ])
  }
  await prisma.user.update({
    where: {
      id: userId,
    },
    data: {
      password: await hashPassword(newPassword),
    },
  })
  return {
    changed: true,
  }
}
const USER_SORTS = {
  newest: {
    createdAt: 'desc',
  },
  oldest: {
    createdAt: 'asc',
  },
  name_asc: {
    fullName: 'asc',
  },
  name_desc: {
    fullName: 'desc',
  },
}

/** Admin: paginated user directory. */
export async function listUsers({ page, limit, search, role, sort }) {
  const {
    skip,
    take,
    page: safePage,
    limit: safeLimit,
  } = getPaginationParams({
    page,
    limit,
  })
  const where = {}
  if (role) where.role = role
  if (search) {
    where.OR = [
      {
        fullName: {
          contains: search,
          mode: 'insensitive',
        },
      },
      {
        email: {
          contains: search,
          mode: 'insensitive',
        },
      },
    ]
  }
  const orderBy = USER_SORTS[sort] ?? USER_SORTS.newest
  const [users, total] = await prisma.$transaction([
    prisma.user.findMany({
      where,
      select: {
        ...publicUserSelect,
        _count: {
          select: {
            orders: true,
          },
        },
      },
      orderBy,
      skip,
      take,
    }),
    prisma.user.count({
      where,
    }),
  ])
  return {
    users,
    total,
    page: safePage,
    limit: safeLimit,
  }
}

/**
 * Admin: changes a user's role.
 *
 * An admin may not demote themselves, which would otherwise make it possible to
 * lock every administrator out of the dashboard.
 */
export async function updateUserRole(actingAdminId, targetUserId, role) {
  if (actingAdminId === targetUserId) {
    throw ApiError.badRequest('You cannot change your own role.')
  }
  const target = await prisma.user.findUnique({
    where: {
      id: targetUserId,
    },
    select: {
      id: true,
    },
  })
  if (!target) throw ApiError.notFound('User not found.')
  return prisma.user.update({
    where: {
      id: targetUserId,
    },
    data: {
      role,
    },
    select: publicUserSelect,
  })
}
