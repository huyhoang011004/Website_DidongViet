import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ClientSession, Model, Types } from 'mongoose';
import { BaseRepository } from '../../../../common/repositories/base.repository';
import { Voucher } from '../schemas/voucher.schema';

@Injectable()
export class VoucherRepository extends BaseRepository<Voucher> {
  constructor(
    @InjectModel(Voucher.name)
    private readonly voucherModel: Model<Voucher>,
  ) {
    super(voucherModel);
  }

  async findByCode(code: string): Promise<Voucher | null> {
    return this.findOne({ code: code.trim().toUpperCase() });
  }

  async findActiveByCode(code: string, now: Date): Promise<Voucher | null> {
    return this.findOne({
      code: code.trim().toUpperCase(),
      isActive: true,
      expiryDate: { $gte: now },
    });
  }

  async findValidForCalculation(code: string, now: Date): Promise<Voucher | null> {
    return this.findOne({
      code: code.trim().toUpperCase(),
      isActive: true,
      startDate: { $lte: now },
      expiryDate: { $gte: now },
    });
  }

  async findAvailableVouchers(params: {
    isHSSVOnly?: boolean;
    includeHSSV: boolean;
    now: Date;
  }): Promise<Voucher[]> {
    const query: Record<string, unknown> = {
      isActive: true,
      expiryDate: { $gte: params.now },
      $expr: { $lt: ['$usedCount', '$usageLimit'] },
    };

    if (params.isHSSVOnly) {
      query.isHSSVOnly = true;
    } else if (!params.includeHSSV) {
      query.isHSSVOnly = { $ne: true };
    }

    return (await this.voucherModel.find(query).sort({ startDate: 1 }).lean().exec()) as Voucher[];
  }

  async countUserVoucherUsage(userId: string, code: string): Promise<number> {
    if (!Types.ObjectId.isValid(userId)) {
      return 0;
    }
    const ordersCollection = this.voucherModel.db.collection('orders');
    return ordersCollection.countDocuments({
      user: new Types.ObjectId(userId),
      appliedVoucher: code.toUpperCase(),
      orderStatus: { $nin: ['Đã hủy'] },
    });
  }

  async incrementUsedCountIfAvailable(
    code: string,
    session?: ClientSession,
  ): Promise<Voucher | null> {
    const now = new Date();
    return (await this.voucherModel
      .findOneAndUpdate(
        {
          code: code.trim().toUpperCase(),
          isActive: true,
          startDate: { $lte: now },
          expiryDate: { $gte: now },
          $expr: { $lt: ['$usedCount', '$usageLimit'] },
        },
        { $inc: { usedCount: 1 } },
        { new: true, ...(session ? { session } : {}) },
      )
      .lean()
      .exec()) as Voucher | null;
  }

  async decrementUsedCount(code: string, session?: ClientSession): Promise<Voucher | null> {
    return (await this.voucherModel
      .findOneAndUpdate(
        {
          code: code.trim().toUpperCase(),
          usedCount: { $gt: 0 },
        },
        { $inc: { usedCount: -1 } },
        { new: true, ...(session ? { session } : {}) },
      )
      .lean()
      .exec()) as Voucher | null;
  }
}
