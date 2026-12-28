import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS, type PermissionKey } from '@expotrims/shared-types';
import type { AuthenticatedRequestUser } from '../auth.types';
import { PermissionsGuard } from './permissions.guard';

function createContext(user?: AuthenticatedRequestUser): ExecutionContext {
  return {
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({
      getRequest: () => ({ user }),
    }),
  } as unknown as ExecutionContext;
}

describe('PermissionsGuard', () => {
  it('allows access when no permissions metadata is attached', () => {
    const reflector = {
      getAllAndOverride: jest.fn().mockReturnValue(undefined),
    } as unknown as Reflector;
    const guard = new PermissionsGuard(reflector);

    expect(guard.canActivate(createContext())).toBe(true);
  });

  it('always allows SUPER_ADMIN regardless of permission list', () => {
    const reflector = {
      getAllAndOverride: jest.fn().mockReturnValue([PERMISSIONS.AUDIT_LOGS_VIEW]),
    } as unknown as Reflector;
    const guard = new PermissionsGuard(reflector);

    const allowed = guard.canActivate(
      createContext({
        userId: 'u1',
        email: 'admin@expobd.net',
        rolePreset: 'SUPER_ADMIN',
        permissions: [],
        sessionId: 's1',
        tokenVersion: 0,
      }),
    );

    expect(allowed).toBe(true);
  });

  it('allows user possessing all required permissions', () => {
    const required: PermissionKey[] = [PERMISSIONS.ORDERS_VIEW, PERMISSIONS.ORDERS_CREATE];
    const reflector = {
      getAllAndOverride: jest.fn().mockReturnValue(required),
    } as unknown as Reflector;
    const guard = new PermissionsGuard(reflector);

    const allowed = guard.canActivate(
      createContext({
        userId: 'u2',
        email: 'marketing@expobd.net',
        rolePreset: 'MARKETING',
        permissions: [PERMISSIONS.ORDERS_VIEW, PERMISSIONS.ORDERS_CREATE],
        sessionId: 's2',
        tokenVersion: 0,
      }),
    );

    expect(allowed).toBe(true);
  });

  it('throws ForbiddenException when a required permission is missing', () => {
    const reflector = {
      getAllAndOverride: jest.fn().mockReturnValue([PERMISSIONS.ORDERS_APPROVE]),
    } as unknown as Reflector;
    const guard = new PermissionsGuard(reflector);

    expect(() =>
      guard.canActivate(
        createContext({
          userId: 'u2',
          email: 'marketing@expobd.net',
          rolePreset: 'MARKETING',
          permissions: [PERMISSIONS.ORDERS_VIEW],
          sessionId: 's2',
          tokenVersion: 0,
        }),
      ),
    ).toThrow(ForbiddenException);
  });
});
