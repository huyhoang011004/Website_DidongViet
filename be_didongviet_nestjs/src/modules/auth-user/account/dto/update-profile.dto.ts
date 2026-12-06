import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  ValidateNested,
} from 'class-validator';

export const VN_PHONE_REGEX = /^(0|\+84)(3|5|7|8|9)[0-9]{8}$/;

export class AddressItemDto {
  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập tỉnh/thành phố' })
  province!: string;

  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập quận/huyện' })
  district!: string;

  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập phường/xã' })
  ward!: string;

  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập địa chỉ cụ thể' })
  streetAddress!: string;

  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;
}

export class UpdateProfileDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @Matches(VN_PHONE_REGEX, { message: 'Số điện thoại Việt Nam không hợp lệ' })
  @IsOptional()
  phone?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AddressItemDto)
  address?: AddressItemDto[];

  @IsString()
  @IsOptional()
  addressText?: string;

  @IsString()
  @IsOptional()
  avatar?: string;
}
