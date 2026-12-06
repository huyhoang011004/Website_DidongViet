import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { MediaService } from '../../../common/utils/media.service';
import { StudentProfileRepository } from '../student-profile/repositories/student-profile.repository';
import {
  AdminCreateAccountDto,
  AdminGetUsersQueryDto,
  AdminUpdateAccountDto,
} from './dto/admin-account.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { AddressItemDto, UpdateProfileDto } from './dto/update-profile.dto';
import { AccountRepository } from './repositories/account.repository';
import { Account } from './schemas/account.schema';

function parseAddressString(addressStr: string): AddressItemDto[] {
  const parts = addressStr
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length < 4) {
    return [];
  }
  const province = parts[parts.length - 1];
  const district = parts[parts.length - 2];
  const ward = parts[parts.length - 3];
  const streetAddress = parts.slice(0, parts.length - 3).join(', ');
  return [{ province, district, ward, streetAddress, isDefault: true }];
}

@Injectable()
export class AccountService {
  constructor(
    private readonly accountRepository: AccountRepository,
    private readonly studentProfileRepository: StudentProfileRepository,
    private readonly mediaService: MediaService,
  ) {}

  async getProfile(userId: string) {
    const user = await this.accountRepository.findById(userId, {
      select: '-password -otpCode',
    });
    if (!user) {
      throw new NotFoundException('Không tìm thấy tài khoản');
    }
    const studentProfile = await this.studentProfileRepository.findByUserId(userId);
    return { user, studentProfile };
  }

  async updateProfile(userId: string, dto: UpdateProfileDto): Promise<Account> {
    const updateData: Partial<Account> = {};
    if (dto.name !== undefined) {
      updateData.name = dto.name.trim();
    }
    if (dto.phone !== undefined) {
      const existingPhone = await this.accountRepository.findByPhone(dto.phone);
      if (existingPhone && String(existingPhone._id) !== userId) {
        throw new ConflictException('Số điện thoại đã được sử dụng');
      }
      updateData.phone = dto.phone.trim();
    }
    if (dto.address !== undefined) {
      updateData.address = dto.address.map((item) => ({
        ...item,
        isDefault: Boolean(item.isDefault),
      }));
    } else if (dto.addressText !== undefined) {
      updateData.address = parseAddressString(dto.addressText).map((item) => ({
        ...item,
        isDefault: Boolean(item.isDefault),
      }));
    }
    if (dto.avatar !== undefined) {
      updateData.avatar = dto.avatar;
    }

    const updated = await this.accountRepository.updateById(userId, updateData, {
      select: '-password -otpCode',
    });
    if (!updated) {
      throw new NotFoundException('Không tìm thấy tài khoản');
    }
    return updated;
  }

  async updateAvatar(userId: string, file: Express.Multer.File): Promise<Account> {
    if (!file) {
      throw new BadRequestException('Vui lòng tải lên ảnh đại diện');
    }
    await this.mediaService.ensureValidMedia(file.path, ['image']);
    await this.mediaService.reencodeImageInPlace(file.path, { maxWidth: 800, maxSizeMB: 2 });

    const currentUser = await this.accountRepository.findById(userId, { select: 'avatar' });
    if (!currentUser) {
      await this.mediaService.deleteFileIfExists(file.path);
      throw new NotFoundException('Không tìm thấy tài khoản');
    }

    const newAvatarUrl = `/uploads/avatars/${file.filename}`;
    const updated = await this.accountRepository.updateById(
      userId,
      { avatar: newAvatarUrl },
      { select: '-password -otpCode' },
    );

    if (currentUser.avatar && currentUser.avatar.startsWith('/uploads/')) {
      await this.mediaService.deleteFileIfExists(currentUser.avatar);
    }

    if (!updated) {
      throw new NotFoundException('Không tìm thấy tài khoản');
    }
    return updated;
  }

  async changePassword(userId: string, dto: ChangePasswordDto): Promise<void> {
    const user = await this.accountRepository.findByIdWithPassword(userId);
    if (!user) {
      throw new NotFoundException('Không tìm thấy tài khoản');
    }

    const isMatch = await bcrypt.compare(dto.oldPassword, user.password);
    if (!isMatch) {
      throw new BadRequestException('Mật khẩu cũ không chính xác');
    }

    const hashedPassword = await bcrypt.hash(dto.newPassword, 10);
    await this.accountRepository.updateById(userId, { password: hashedPassword });
  }

  async softDeleteOwnProfile(userId: string): Promise<void> {
    const updated = await this.accountRepository.updateById(userId, {
      isDeleted: true,
      deletedAt: new Date(),
    });
    if (!updated) {
      throw new NotFoundException('Không tìm thấy tài khoản');
    }
    await this.studentProfileRepository.resetHssvStatusByUserId(userId);
  }

  async getAllUsersForAdmin(query: AdminGetUsersQueryDto) {
    const result = await this.accountRepository.findAllForAdmin({
      status: query.status,
      page: query.page,
      limit: query.limit,
      search: query.search,
    });

    return {
      success: true,
      currentPage: result.page,
      totalPages: result.totalPages,
      totalUsers: result.total,
      users: result.items,
    };
  }

  async createAccountByAdmin(dto: AdminCreateAccountDto) {
    const normalizedEmail = dto.email.trim().toLowerCase();
    const existingEmail = await this.accountRepository.findByEmail(normalizedEmail);
    if (existingEmail) {
      throw new ConflictException('Email đã tồn tại');
    }

    const existingPhone = await this.accountRepository.findByPhone(dto.phone);
    if (existingPhone) {
      throw new ConflictException('Số điện thoại đã tồn tại');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const created = await this.accountRepository.create({
      name: dto.name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: dto.phone.trim(),
      role: dto.role,
      isVerified: true,
    });

    return {
      id: created._id,
      name: created.name,
      email: created.email,
      role: created.role,
    };
  }

  async updateAccountByAdmin(id: string, dto: AdminUpdateAccountDto): Promise<Account> {
    const existing = await this.accountRepository.findById(id);
    if (!existing) {
      throw new NotFoundException('Không tìm thấy người dùng');
    }

    const updateData: Partial<Account> = {};
    if (dto.name !== undefined) updateData.name = dto.name.trim();
    if (dto.phone !== undefined) updateData.phone = dto.phone.trim();
    if (dto.email !== undefined) updateData.email = dto.email.trim().toLowerCase();
    if (dto.address !== undefined) {
      updateData.address = dto.address.map((item) => ({
        ...item,
        isDefault: Boolean(item.isDefault),
      }));
    }
    if (dto.role !== undefined) updateData.role = dto.role;
    if (dto.isDeleted !== undefined) {
      updateData.isDeleted = dto.isDeleted;
      updateData.deletedAt = dto.isDeleted ? new Date() : null;
    }

    const updated = await this.accountRepository.updateById(id, updateData, {
      select: '-password -otpCode',
    });
    if (!updated) {
      throw new NotFoundException('Không tìm thấy người dùng');
    }
    return updated;
  }

  async toggleSoftDeleteByAdmin(id: string): Promise<{ user: Account; isDeleted: boolean }> {
    const target = await this.accountRepository.findById(id);
    if (!target) {
      throw new NotFoundException('Không tìm thấy người dùng');
    }
    if (target.email === 'admin@gmail.com' || target.name === 'Admin') {
      throw new ForbiddenException('Không thể khóa tài khoản quản trị viên mặc định');
    }

    const nextDeleted = !target.isDeleted;
    const updated = await this.accountRepository.updateById(
      id,
      {
        isDeleted: nextDeleted,
        deletedAt: nextDeleted ? new Date() : null,
      },
      { select: '-password -otpCode' },
    );
    if (!updated) {
      throw new NotFoundException('Không tìm thấy người dùng');
    }
    return { user: updated, isDeleted: nextDeleted };
  }

  async hardDeleteByAdmin(id: string): Promise<void> {
    const target = await this.accountRepository.findById(id);
    if (!target) {
      throw new NotFoundException('Không tìm thấy người dùng');
    }
    if (target.email === 'admin@gmail.com' || target.name === 'Admin') {
      throw new ForbiddenException('Không thể xóa tài khoản quản trị viên mặc định');
    }

    await this.accountRepository.deleteById(id);
    await this.studentProfileRepository.deleteByUserId(id);
  }
}
