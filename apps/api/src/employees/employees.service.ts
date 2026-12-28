import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  EmployeeItem,
  PaginatedResult,
  PermissionKey,
  SystemRolePreset,
} from '@expotrims/shared-types';
import type { Prisma, SystemRolePreset as PrismaRole, User } from '@prisma/client';
import { PasswordService } from '../auth/password.service';
import { resolveUserPermissions } from '../auth/permission-resolver';
import { SessionService } from '../auth/session.service';
import { PrismaService } from '../prisma/prisma.service';
import type { CreateEmployeeDto } from './dto/create-employee.dto';
import type { UpdateEmployeeDto } from './dto/update-employee.dto';

export interface ListEmployeesQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: 'active' | 'blocked' | 'all';
}

@Injectable()
export class EmployeesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwordService: PasswordService,
    private readonly sessionService: SessionService,
  ) {}

  async list(query: ListEmployeesQuery): Promise<PaginatedResult<EmployeeItem>> {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(100, Math.max(1, query.limit ?? 20));
    const search = query.search?.trim();

    const where: Prisma.UserWhereInput = {
      deletedAt: null,
      ...(query.status === 'active'
        ? { isActive: true, isBlocked: false }
        : query.status === 'blocked'
          ? { OR: [{ isBlocked: true }, { isActive: false }] }
          : {}),
      ...(search
        ? {
            OR: [
              { fullName: { contains: search, mode: 'insensitive' } },
              { email: { contains: search, mode: 'insensitive' } },
              { department: { contains: search, mode: 'insensitive' } },
              { designation: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [total, users] = await Promise.all([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));

    return {
      items: users.map((user) => this.toItem(user)),
      meta: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    };
  }

  async create(dto: CreateEmployeeDto): Promise<EmployeeItem> {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existing) {
      throw new ConflictException('An employee with this email already exists.');
    }

    const passwordHash = await this.passwordService.hash(dto.password);
    const created = await this.prisma.user.create({
      data: {
        email: dto.email,
        passwordHash,
        fullName: dto.fullName,
        phone: dto.phone ?? null,
        department: dto.department ?? null,
        designation: dto.designation ?? null,
        rolePreset: dto.rolePreset as PrismaRole,
        customPermissions: dto.customPermissions ?? [],
      },
    });

    return this.toItem(created);
  }

  async update(
    id: string,
    dto: UpdateEmployeeDto,
    actorId: string,
  ): Promise<EmployeeItem> {
    const existing = await this.prisma.user.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException('Employee not found.');
    }

    if (id === actorId && (dto.isBlocked === true || dto.isActive === false)) {
      throw new BadRequestException('You cannot block or deactivate your own account.');
    }

    const updated = await this.prisma.user.update({
      where: { id },
      data: {
        ...(dto.fullName !== undefined ? { fullName: dto.fullName } : {}),
        ...(dto.phone !== undefined ? { phone: dto.phone } : {}),
        ...(dto.department !== undefined ? { department: dto.department } : {}),
        ...(dto.designation !== undefined ? { designation: dto.designation } : {}),
        ...(dto.rolePreset !== undefined
          ? { rolePreset: dto.rolePreset as PrismaRole }
          : {}),
        ...(dto.customPermissions !== undefined
          ? { customPermissions: dto.customPermissions }
          : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
        ...(dto.isBlocked !== undefined ? { isBlocked: dto.isBlocked } : {}),
      },
    });

    if (dto.isBlocked === true || dto.isActive === false) {
      await this.sessionService.revokeAllForUser(id);
    }

    return this.toItem(updated);
  }

  private toItem(user: User): EmployeeItem {
    const rolePreset = user.rolePreset as SystemRolePreset;
    const resolved = resolveUserPermissions(rolePreset, user.customPermissions);

    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      phone: user.phone,
      department: user.department,
      designation: user.designation,
      rolePreset,
      customPermissions: user.customPermissions as PermissionKey[],
      resolvedPermissionCount: resolved.length,
      isActive: user.isActive,
      isBlocked: user.isBlocked,
      lastLoginAt: user.lastLoginAt ? user.lastLoginAt.toISOString() : null,
      createdAt: user.createdAt.toISOString(),
    };
  }
}
