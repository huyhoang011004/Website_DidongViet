import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { BaseRepository, PaginatedResult } from '../../../../common/repositories/base.repository';
import { HssvVerificationStatus, StudentProfile } from '../schemas/student-profile.schema';

@Injectable()
export class StudentProfileRepository extends BaseRepository<StudentProfile> {
  constructor(
    @InjectModel(StudentProfile.name)
    studentProfileModel: Model<StudentProfile>,
  ) {
    super(studentProfileModel);
  }

  async findByUserId(
    userId: string | Types.ObjectId,
    options?: { populateUser?: boolean },
  ): Promise<StudentProfile | null> {
    const objectId = typeof userId === 'string' ? new Types.ObjectId(userId) : userId;
    return this.findOne(
      { userId: objectId },
      options?.populateUser
        ? { populate: { path: 'userId', select: 'name email phone' } }
        : undefined,
    );
  }

  async findPendingPaginated(page = 1, limit = 10): Promise<PaginatedResult<StudentProfile>> {
    return this.paginate({
      filter: { isHSSVVerified: HssvVerificationStatus.PENDING },
      page,
      limit,
      sort: { createdAt: -1 },
      populate: { path: 'userId', select: 'name email phone' },
    });
  }

  async resetHssvStatusByUserId(userId: string | Types.ObjectId): Promise<void> {
    const objectId = typeof userId === 'string' ? new Types.ObjectId(userId) : userId;
    await this.updateOne(
      { userId: objectId },
      { isHSSVVerified: HssvVerificationStatus.UNVERIFIED },
    );
  }

  async deleteByUserId(userId: string | Types.ObjectId): Promise<void> {
    const objectId = typeof userId === 'string' ? new Types.ObjectId(userId) : userId;
    await this.deleteMany({ userId: objectId });
  }
}
