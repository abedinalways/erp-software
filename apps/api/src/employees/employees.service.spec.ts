import { BadRequestException, ConflictException } from '@nestjs/common';
import type { PasswordService } from '../auth/password.service';
import type { SessionService } from '../auth/session.service';
import type { PrismaService } from '../prisma/prisma.service';
import { EmployeesService } from './employees.service';

describe('EmployeesService', () => {
  const prismaMock = {
    user: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      count: jest.fn(),
      findMany: jest.fn(),
    },
  } as unknown as PrismaService;

  const passwordMock = {
    hash: jest.fn().mockResolvedValue('hashed_password'),
  } as unknown as PasswordService;

  const sessionMock = {
    revokeAllForUser: jest.fn().mockResolvedValue(1),
  } as unknown as SessionService;

  const service = new EmployeesService(prismaMock, passwordMock, sessionMock);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('throws ConflictException when creating duplicate email', async () => {
    (prismaMock.user.findUnique as jest.Mock).mockResolvedValueOnce({ id: 'u1' });

    await expect(
      service.create({
        email: 'dup@expobd.net',
        password: 'Password1',
        fullName: 'Duplicate User',
        rolePreset: 'MARKETING',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('prevents an administrator from blocking their own account', async () => {
    (prismaMock.user.findFirst as jest.Mock).mockResolvedValueOnce({
      id: 'admin-1',
      deletedAt: null,
    });

    await expect(
      service.update('admin-1', { isBlocked: true }, 'admin-1'),
    ).rejects.toThrow(BadRequestException);
  });

  it('revokes all sessions immediately when blocking another employee', async () => {
    const now = new Date();
    (prismaMock.user.findFirst as jest.Mock).mockResolvedValueOnce({
      id: 'emp-2',
      deletedAt: null,
    });
    (prismaMock.user.update as jest.Mock).mockResolvedValueOnce({
      id: 'emp-2',
      email: 'staff@expobd.net',
      fullName: 'Staff User',
      phone: null,
      department: 'Sales',
      designation: 'Officer',
      rolePreset: 'MARKETING',
      customPermissions: [],
      isActive: true,
      isBlocked: true,
      lastLoginAt: null,
      createdAt: now,
    });

    const result = await service.update('emp-2', { isBlocked: true }, 'admin-1');

    expect(result.isBlocked).toBe(true);
    expect(sessionMock.revokeAllForUser).toHaveBeenCalledWith('emp-2');
  });
});
