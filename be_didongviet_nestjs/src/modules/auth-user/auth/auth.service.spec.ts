import { jest } from '@jest/globals';
import { UnauthorizedException } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import type { JwtService } from '@nestjs/jwt';
import { Types } from 'mongoose';
import type { EmailService as EmailServiceType } from '../../../common/utils/email.service';
import { AccountRepository } from '../account/repositories/account.repository';
import { AccountRole } from '../account/schemas/account.schema';
import { SessionRepository } from './repositories/session.repository';

import type { AuthService as AuthServiceType } from './auth.service';

jest.unstable_mockModule('@nestjs/config', () => ({
  ConfigService: class ConfigService {},
}));
jest.unstable_mockModule('@nestjs/jwt', () => ({
  JwtService: class JwtService {},
}));

let AuthServiceCtor: typeof AuthServiceType;
let otpTtlMinutes: number;

beforeAll(async () => {
  ({ AuthService: AuthServiceCtor } = await import('./auth.service'));
  ({ OTP_TTL_MINUTES: otpTtlMinutes } = await import('../../../common/utils/email.service'));
});

describe('AuthService Spec-locked Tests', () => {
  let service: AuthServiceType;
  let accountRepository: {
    findById: jest.Mock<(...args: unknown[]) => Promise<unknown>>;
    findByEmail: jest.Mock<(...args: unknown[]) => Promise<unknown>>;
    findByEmailWithSecrets: jest.Mock<(...args: unknown[]) => Promise<unknown>>;
    findByPhone: jest.Mock<(...args: unknown[]) => Promise<unknown>>;
    create: jest.Mock<(...args: unknown[]) => Promise<unknown>>;
    updateById: jest.Mock<(...args: unknown[]) => Promise<unknown>>;
  };
  let sessionRepository: {
    findByRefreshToken: jest.Mock<(...args: unknown[]) => Promise<unknown>>;
    deleteByRefreshToken: jest.Mock<(...args: unknown[]) => Promise<unknown>>;
    deleteAllByUserId: jest.Mock<(...args: unknown[]) => Promise<unknown>>;
    create: jest.Mock<(...args: unknown[]) => Promise<unknown>>;
  };
  let jwtService: {
    signAsync: jest.Mock<(...args: unknown[]) => Promise<string>>;
  };
  let configService: {
    get: jest.Mock<(key: string) => string | undefined>;
    getOrThrow: jest.Mock<(key: string) => string>;
  };
  let emailService: {
    sendOTPEmail: jest.Mock<(...args: unknown[]) => Promise<void>>;
  };

  beforeEach(() => {
    accountRepository = {
      findById: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
      findByEmail: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
      findByEmailWithSecrets: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
      findByPhone: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
      create: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
      updateById: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
    };
    sessionRepository = {
      findByRefreshToken: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
      deleteByRefreshToken: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
      deleteAllByUserId: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
      create: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
    };
    jwtService = {
      signAsync: jest.fn<(...args: unknown[]) => Promise<string>>().mockResolvedValue('new.jwt.access'),
    };
    configService = {
      get: jest.fn<(key: string) => string | undefined>().mockReturnValue(undefined),
      getOrThrow: jest.fn<(key: string) => string>().mockReturnValue('test-access-secret'),
    };
    emailService = {
      sendOTPEmail: jest.fn<(...args: unknown[]) => Promise<void>>().mockResolvedValue(undefined),
    };

    service = new AuthServiceCtor(
      accountRepository as unknown as AccountRepository,
      sessionRepository as unknown as SessionRepository,
      jwtService as unknown as JwtService,
      configService as unknown as ConfigService,
      emailService as unknown as EmailServiceType,
    );
  });

  it('googleLogin từ chối khi thiếu GOOGLE_CLIENT_ID (fail-closed)', async () => {
    configService.get.mockReturnValue(undefined);
    await expect(
      service.googleLogin({ idToken: 'any.google.id.token' }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('googleLogin từ chối idToken giả mạo với 401 UnauthorizedException', async () => {
    configService.get.mockImplementation((key: string) =>
      key === 'GOOGLE_CLIENT_ID' ? 'test-google-client-id' : undefined,
    );
    await expect(
      service.googleLogin({ idToken: 'fake.google.id.token' }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('refresh thực hiện rotation: thu hồi token cũ và cấp cặp token mới', async () => {
    const userId = new Types.ObjectId();
    sessionRepository.deleteByRefreshToken.mockResolvedValue({
      _id: new Types.ObjectId(),
      userId,
      refreshToken: 'old-refresh-token',
      expiresAt: new Date(Date.now() + 60_000),
    });
    accountRepository.findById.mockResolvedValue({
      _id: userId,
      role: AccountRole.USER,
      isDeleted: false,
    });
    sessionRepository.create.mockResolvedValue({});

    const result = await service.refresh('old-refresh-token');

    expect(sessionRepository.deleteByRefreshToken).toHaveBeenCalledWith('old-refresh-token');
    expect(sessionRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        userId,
      }),
    );
    expect(result.accessToken).toBe('new.jwt.access');
    expect(result.refreshToken).toBeTruthy();
    expect(result.refreshToken).not.toBe('old-refresh-token');
  });

  it('refresh từ chối token không tồn tại hoặc đã bị thu hồi với 401', async () => {
    sessionRepository.deleteByRefreshToken.mockResolvedValue(null);

    await expect(service.refresh('revoked-or-unknown-token')).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('forgotPassword đặt TTL OTP thống nhất 5 phút và gửi email', async () => {
    const userId = new Types.ObjectId();
    accountRepository.findByEmail.mockResolvedValue({
      _id: userId,
      email: 'user@example.com',
    });

    const before = Date.now();
    await service.forgotPassword({ email: 'user@example.com' });
    const after = Date.now();

    const updateCall = accountRepository.updateById.mock.calls[0];
    const updatePayload = updateCall[1] as { otpExpires: Date; otpCode: string };
    const expectedMin = before + otpTtlMinutes * 60 * 1000;
    const expectedMax = after + otpTtlMinutes * 60 * 1000;

    expect(updatePayload.otpExpires.getTime()).toBeGreaterThanOrEqual(expectedMin);
    expect(updatePayload.otpExpires.getTime()).toBeLessThanOrEqual(expectedMax);
    expect(emailService.sendOTPEmail).toHaveBeenCalledWith(
      'user@example.com',
      updatePayload.otpCode,
      'reset-password',
    );
  });
});
