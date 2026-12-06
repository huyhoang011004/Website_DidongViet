import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Types } from 'mongoose';
import { MediaService } from '../../../common/utils/media.service';
import {
  PendingStudentQueryDto,
  UpdateStudentProfileDto,
  VerifyStudentProfileDto,
} from './dto/student-profile.dto';
import { StudentProfileRepository } from './repositories/student-profile.repository';
import { HssvVerificationStatus, StudentProfile } from './schemas/student-profile.schema';

@Injectable()
export class StudentProfileService {
  constructor(
    private readonly studentProfileRepository: StudentProfileRepository,
    private readonly mediaService: MediaService,
  ) {}

  async uploadCard(userId: string, file: Express.Multer.File): Promise<StudentProfile> {
    if (!file) {
      throw new BadRequestException('Vui lòng tải lên ảnh thẻ học sinh/sinh viên');
    }
    await this.mediaService.ensureValidMedia(file.path, ['image']);

    const existing = await this.studentProfileRepository.findByUserId(userId);
    if (
      existing &&
      (existing.isHSSVVerified === HssvVerificationStatus.VERIFIED ||
        existing.isHSSVVerified === HssvVerificationStatus.PENDING)
    ) {
      await this.mediaService.deleteFileIfExists(file.path);
      throw new BadRequestException(
        existing.isHSSVVerified === HssvVerificationStatus.VERIFIED
          ? 'Tài khoản HSSV đã được xác thực'
          : 'Hồ sơ HSSV đang chờ duyệt, vui lòng không gửi lại',
      );
    }

    await this.mediaService.reencodeImageInPlace(file.path, { maxWidth: 1080, maxSizeMB: 2 });
    const imageUrl = `/uploads/verify/${file.filename}`;

    if (existing) {
      if (existing.studentCardImage && existing.studentCardImage.startsWith('/uploads/')) {
        await this.mediaService.deleteFileIfExists(existing.studentCardImage);
      }
      const updated = await this.studentProfileRepository.updateById(String(existing._id), {
        studentCardImage: imageUrl,
        isHSSVVerified: HssvVerificationStatus.PENDING,
        $unset: { rejectedReason: 1 },
      });
      if (!updated) {
        throw new NotFoundException('Không tìm thấy hồ sơ HSSV');
      }
      return updated;
    }

    return this.studentProfileRepository.create({
      userId: new Types.ObjectId(userId),
      studentCardImage: imageUrl,
      studentIdCard: 'PENDING_ID',
      schoolName: 'PENDING_SCHOOL',
      isHSSVVerified: HssvVerificationStatus.PENDING,
    });
  }

  async updateProfile(userId: string, dto: UpdateStudentProfileDto): Promise<StudentProfile> {
    const existing = await this.studentProfileRepository.findByUserId(userId);

    if (existing) {
      const updated = await this.studentProfileRepository.updateById(String(existing._id), {
        studentIdCard: dto.studentIdCard.trim(),
        schoolName: dto.schoolName.trim(),
        ...(dto.studentCardImage ? { studentCardImage: dto.studentCardImage } : {}),
        isHSSVVerified: HssvVerificationStatus.PENDING,
        rejectedReason: undefined,
      });
      if (!updated) {
        throw new NotFoundException('Không tìm thấy hồ sơ HSSV');
      }
      return updated;
    }

    if (!dto.studentCardImage) {
      throw new BadRequestException('Vui lòng tải lên ảnh thẻ học sinh/sinh viên trước');
    }

    return this.studentProfileRepository.create({
      userId: new Types.ObjectId(userId),
      studentIdCard: dto.studentIdCard.trim(),
      schoolName: dto.schoolName.trim(),
      studentCardImage: dto.studentCardImage,
      isHSSVVerified: HssvVerificationStatus.PENDING,
    });
  }

  async getMyProfile(userId: string): Promise<StudentProfile | null> {
    return this.studentProfileRepository.findByUserId(userId, { populateUser: true });
  }

  async getPendingProfiles(query: PendingStudentQueryDto) {
    return this.studentProfileRepository.findPendingPaginated(query.page ?? 1, query.limit ?? 10);
  }

  async verifyProfile(id: string, dto: VerifyStudentProfileDto) {
    const profile = await this.studentProfileRepository.findById(id);
    if (!profile) {
      throw new NotFoundException('Không tìm thấy hồ sơ HSSV');
    }

    if (dto.status === HssvVerificationStatus.REJECTED) {
      await this.studentProfileRepository.updateById(id, {
        isHSSVVerified: HssvVerificationStatus.REJECTED,
        rejectedReason: dto.rejectedReason?.trim() || 'Thông tin thẻ không hợp lệ',
      });
      return {
        success: true,
        message: 'Đã từ chối hồ sơ xác thực HSSV',
      };
    }

    const updateData: Partial<StudentProfile> = {
      isHSSVVerified: HssvVerificationStatus.VERIFIED,
      rejectedReason: undefined,
    };
    if (dto.studentIdCard) updateData.studentIdCard = dto.studentIdCard.trim();
    if (dto.schoolName) updateData.schoolName = dto.schoolName.trim();

    await this.studentProfileRepository.updateById(id, updateData);

    const voucherCode = `HSSV-${String(profile._id).slice(-6).toUpperCase()}`;
    return {
      success: true,
      message: 'Xác thực hồ sơ HSSV thành công',
      voucherCode,
      instruction: 'Sử dụng mã ưu đãi HSSV khi thanh toán đơn hàng',
    };
  }
}
