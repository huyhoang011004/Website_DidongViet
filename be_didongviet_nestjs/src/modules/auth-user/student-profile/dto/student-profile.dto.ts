import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, Max, Min } from 'class-validator';
import { HssvVerificationStatus } from '../schemas/student-profile.schema';

export class UpdateStudentProfileDto {
  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập mã số sinh viên/học sinh' })
  studentIdCard!: string;

  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập tên trường' })
  schoolName!: string;

  @IsString()
  @IsOptional()
  studentCardImage?: string;
}

export class PendingStudentQueryDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  page?: number = 1;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  @IsOptional()
  limit?: number = 10;
}

export class VerifyStudentProfileDto {
  @IsEnum([HssvVerificationStatus.VERIFIED, HssvVerificationStatus.REJECTED], {
    message: 'Trạng thái duyệt phải là "Đã xác thực" hoặc "Bị từ chối"',
  })
  status!: HssvVerificationStatus.VERIFIED | HssvVerificationStatus.REJECTED;

  @IsString()
  @IsOptional()
  studentIdCard?: string;

  @IsString()
  @IsOptional()
  schoolName?: string;

  @IsString()
  @IsOptional()
  citizenId?: string;

  @IsString()
  @IsOptional()
  rejectedReason?: string;
}
