import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { Observable, tap } from 'rxjs';
import type { AuthenticatedRequestUser } from '../auth/auth.types';
import { AUDITABLE_META_KEY, type AuditableMetadata } from './auditable.decorator';
import { AuditService } from './audit.service';

interface RequestWithAuth extends Request {
  user?: AuthenticatedRequestUser;
}

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(
    private readonly reflector: Reflector,
    private readonly auditService: AuditService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const metadata = this.reflector.getAllAndOverride<AuditableMetadata>(
      AUDITABLE_META_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!metadata) {
      return next.handle();
    }

    const request = context.switchToHttp().getRequest<RequestWithAuth>();

    return next.handle().pipe(
      tap((responseBody) => {
        const entityId = this.extractEntityId(request, responseBody);
        void this.auditService.record({
          actorId: request.user?.userId ?? null,
          actorEmail: request.user?.email ?? null,
          action: metadata.action,
          entityType: metadata.entityType,
          entityId,
          ipAddress: request.ip ?? null,
          userAgent: request.headers['user-agent'] ?? null,
        });
      }),
    );
  }

  private extractEntityId(request: Request, responseBody: unknown): string | null {
    const paramId = request.params?.['id'];
    if (typeof paramId === 'string' && paramId.length > 0) {
      return paramId;
    }
    if (typeof responseBody === 'object' && responseBody !== null && 'id' in responseBody) {
      const idValue = (responseBody as { id: unknown }).id;
      if (typeof idValue === 'string') {
        return idValue;
      }
    }
    return null;
  }
}
