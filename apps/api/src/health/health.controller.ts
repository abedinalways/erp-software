import { Controller, Get } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { SystemHealthPayload } from '@expotrims/shared-types';

@ApiTags('System Health')
@Controller('health')
export class HealthController {
  constructor(private readonly configService: ConfigService) {}

  @Get()
  @ApiOperation({ summary: 'Check Core API liveness and runtime status' })
  @ApiOkResponse({ description: 'Core API is healthy and serving requests.' })
  check(): SystemHealthPayload {
    return {
      service: 'expotrims-core-api',
      status: 'ok',
      version: '0.1.0',
      environment: this.configService.get<string>('NODE_ENV', 'development'),
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    };
  }
}
