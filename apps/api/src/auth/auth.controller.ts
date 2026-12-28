import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import {
  REFRESH_COOKIE_NAME,
  type AuthenticatedRequestUser,
  type RequestClientContext,
} from './auth.types';
import { CurrentUser } from './decorators/current-user.decorator';
import { Public } from './decorators/public.decorator';
import { ChangePasswordDto } from './dto/change-password.dto';
import { LoginDto } from './dto/login.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { TokenService } from './token.service';

@ApiTags('Authentication & Profile')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly tokenService: TokenService,
  ) {}

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @ApiOperation({ summary: 'Sign in with email and password' })
  async login(
    @Body() dto: LoginDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.authService.login(dto, this.getClientContext(request));
    this.tokenService.setRefreshCookie(
      response,
      result.issuedSession.rawRefreshToken,
      result.issuedSession.expiresAt,
    );
    return result.payload;
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Rotate refresh token cookie and issue new access token' })
  async refresh(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const rawToken = this.extractRefreshCookie(request);
    try {
      const result = await this.authService.refresh(
        rawToken,
        this.getClientContext(request),
      );
      this.tokenService.setRefreshCookie(
        response,
        result.issuedSession.rawRefreshToken,
        result.issuedSession.expiresAt,
      );
      return result.payload;
    } catch (error: unknown) {
      this.tokenService.clearRefreshCookie(response);
      throw error;
    }
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Sign out current session and clear refresh cookie' })
  async logout(
    @CurrentUser() user: AuthenticatedRequestUser,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const rawToken = this.extractRefreshCookie(request);
    const result = await this.authService.logout(
      rawToken,
      user,
      this.getClientContext(request),
    );
    this.tokenService.clearRefreshCookie(response);
    return result;
  }

  @Post('logout-all')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Revoke all active sessions for current user' })
  async logoutAll(
    @CurrentUser() user: AuthenticatedRequestUser,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.authService.logoutAll(
      user.userId,
      user.email,
      this.getClientContext(request),
    );
    this.tokenService.clearRefreshCookie(response);
    return result;
  }

  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Return authenticated user profile and resolved permissions' })
  getMe(@CurrentUser() user: AuthenticatedRequestUser) {
    return this.authService.getMe(user.userId);
  }

  @Patch('profile')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update own profile details' })
  updateProfile(
    @CurrentUser() user: AuthenticatedRequestUser,
    @Body() dto: UpdateProfileDto,
    @Req() request: Request,
  ) {
    return this.authService.updateProfile(
      user.userId,
      dto,
      this.getClientContext(request),
    );
  }

  @Post('change-password')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Change own password and revoke all existing sessions' })
  async changePassword(
    @CurrentUser() user: AuthenticatedRequestUser,
    @Body() dto: ChangePasswordDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.authService.changePassword(
      user.userId,
      dto,
      this.getClientContext(request),
    );
    this.tokenService.clearRefreshCookie(response);
    return result;
  }

  @Get('sessions')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List active sessions for current user' })
  listSessions(@CurrentUser() user: AuthenticatedRequestUser) {
    return this.authService.listSessions(user.userId, user.sessionId);
  }

  @Delete('sessions/:id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Revoke a specific session belonging to current user' })
  revokeSession(
    @CurrentUser() user: AuthenticatedRequestUser,
    @Param('id') sessionId: string,
  ) {
    return this.authService.revokeSession(user.userId, sessionId);
  }

  private extractRefreshCookie(request: Request): string | undefined {
    const cookies = request.cookies as Record<string, unknown> | undefined;
    const raw = cookies?.[REFRESH_COOKIE_NAME];
    return typeof raw === 'string' ? raw : undefined;
  }

  private getClientContext(request: Request): RequestClientContext {
    return {
      ipAddress: request.ip ?? null,
      userAgent: request.headers['user-agent'] ?? null,
    };
  }
}
