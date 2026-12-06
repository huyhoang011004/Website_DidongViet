import { jest } from '@jest/globals';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Types } from 'mongoose';
import { MediaService } from '../../../common/utils/media.service';
import { StudentProfileRepository } from '../student-profile/repositories/student-profile.repository';
import { AccountService } from './account.service';
import { AccountRepository } from './repositories/account.repository';
import { AccountRole } from './schemas/account.schema';

describe('AccountService', () => {
  let service: AccountService;
  let accountRepository: {
    findById: jest.Mock<(...args: unknown[]) => Promise<unknown>>;
    findByIdWithPassword: jest.Mock<(...args: unknown[]) => Promise<unknown>>;
    findByEmail: jest.Mock<(...args: unknown[]) => Promise<unknown>>;
    findByPhone: jest.Mock<(...args: unknown[]) => Promise<unknown>>;
    findAllForAdmin: jest.Mock<(...args: unknown[]) => Promise<unknown>>;
    create: jest.Mock<(...args: unknown[]) => Promise<unknown>>;
    updateById: jest.Mock<(...args: unknown[]) => Promise<unknown>>;
    deleteById: jest.Mock<(...args: unknown[]) => Promise<unknown>>;
  };
  let studentProfileRepository: {
    findByUserId: jest.Mock<(...args: unknown[]) => Promise<unknown>>;
    resetHssvStatusByUserId: jest.Mock<(...args: unknown[]) => Promise<unknown>>;
    deleteByUserId: jest.Mock<(...args: unknown[]) => Promise<unknown>>;
  };
  let mediaService: {
    ensureValidMedia: jest.Mock<(...args: unknown[]) => Promise<unknown>>;
    reencodeImageInPlace: jest.Mock<(...args: unknown[]) => Promise<unknown>>;
    deleteFileIfExists: jest.Mock<(...args: unknown[]) => Promise<unknown>>;
  };

  beforeEach(() => {
    accountRepository = {
      findById: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
      findByIdWithPassword: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
      findByEmail: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
      findByPhone: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
      findAllForAdmin: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
      create: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
      updateById: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
      deleteById: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
    };
    studentProfileRepository = {
      findByUserId: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
      resetHssvStatusByUserId: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
      deleteByUserId: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
    };
    mediaService = {
      ensureValidMedia: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
      reencodeImageInPlace: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
      deleteFileIfExists: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
    };

    service = new AccountService(
      accountRepository as unknown as AccountRepository,
      studentProfileRepository as unknown as StudentProfileRepository,
      mediaService as unknown as MediaService,
    );
  });

  it('getProfile trả về user và studentProfile', async () => {
    const id = new Types.ObjectId().toString();
    accountRepository.findById.mockResolvedValue({ _id: id, name: 'Test' });
    studentProfileRepository.findByUserId.mockResolvedValue({ _id: 'sp1' });

    const res = await service.getProfile(id);
    expect(res).toEqual({
      user: { _id: id, name: 'Test' },
      studentProfile: { _id: 'sp1' },
    });
  });

  it('getProfile ném NotFoundException khi user không tồn tại', async () => {
    accountRepository.findById.mockResolvedValue(null);
    await expect(service.getProfile(new Types.ObjectId().toString())).rejects.toThrow(
      NotFoundException,
    );
  });

  it('updateProfile ném ConflictException nếu SĐT trùng với người khác', async () => {
    const userId = new Types.ObjectId().toString();
    const otherId = new Types.ObjectId().toString();
    accountRepository.findByPhone.mockResolvedValue({ _id: otherId, phone: '0901234567' });

    await expect(
      service.updateProfile(userId, { phone: '0901234567' }),
    ).rejects.toThrow(ConflictException);
  });

  it('changePassword ném BadRequestException khi mật khẩu cũ sai', async () => {
    const userId = new Types.ObjectId().toString();
    accountRepository.findByIdWithPassword.mockResolvedValue({
      _id: userId,
      password: '$2a$10$invalidhashvalue000000000000000000000000000000',
    });

    await expect(
      service.changePassword(userId, { oldPassword: 'wrong', newPassword: 'newpassword123' }),
    ).rejects.toThrow(BadRequestException);
  });

  it('toggleSoftDeleteByAdmin chặn khóa tài khoản admin mặc định', async () => {
    const id = new Types.ObjectId().toString();
    accountRepository.findById.mockResolvedValue({
      _id: id,
      email: 'admin@gmail.com',
      name: 'Admin',
      role: AccountRole.ADMIN,
    });

    await expect(service.toggleSoftDeleteByAdmin(id)).rejects.toThrow(ForbiddenException);
  });

  it('softDeleteOwnProfile đặt isDeleted=true và reset HSSV status', async () => {
    const id = new Types.ObjectId().toString();
    accountRepository.updateById.mockResolvedValue({ _id: id, isDeleted: true });

    await service.softDeleteOwnProfile(id);
    expect(accountRepository.updateById).toHaveBeenCalledWith(
      id,
      expect.objectContaining({ isDeleted: true }),
    );
    expect(studentProfileRepository.resetHssvStatusByUserId).toHaveBeenCalledWith(id);
  });
});
