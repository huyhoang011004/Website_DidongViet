import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { StudentProfileModule } from '../../auth-user/student-profile/student-profile.module';
import { VoucherRepository } from './repositories/voucher.repository';
import { Voucher, VoucherSchema } from './schemas/voucher.schema';
import { VoucherCalculatorService } from './voucher-calculator.service';
import { VoucherAdminController } from './voucher.admin.controller';
import { VoucherController } from './voucher.controller';
import { VoucherService } from './voucher.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Voucher.name, schema: VoucherSchema }]),
    StudentProfileModule,
  ],
  controllers: [VoucherAdminController, VoucherController],
  providers: [VoucherRepository, VoucherService, VoucherCalculatorService],
  exports: [VoucherRepository, VoucherService, VoucherCalculatorService],
})
export class VoucherModule {}
