import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MediaService } from '../../../common/utils/media.service';
import { ReturnOrderDto } from './dto/order.dto';
import { assertCanReturnOrder } from './helpers/order-ghn.helper';
import { OrderRepository } from './repositories/order.repository';
import { Order, OrderStatus, ReturnStatus } from './schemas/order.schema';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export interface UploadedOrderReturnFiles {
  returnImages?: Express.Multer.File[];
  returnVideo?: Express.Multer.File[];
}

function parseMediaArray(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw.filter((item): item is string => typeof item === 'string');
  }
  if (typeof raw === 'string' && raw.trim()) {
    try {
      const parsed = JSON.parse(raw) as unknown;
      return Array.isArray(parsed)
        ? parsed.filter((item): item is string => typeof item === 'string')
        : [];
    } catch {
      return [];
    }
  }
  return [];
}

@Injectable()
export class OrderReturnService {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly mediaService: MediaService,
  ) {}

  async confirmOrderReceived(orderId: string, userId: string): Promise<Order> {
    const order = await this.orderRepository.findById(orderId);
    if (!order) {
      throw new NotFoundException('Không tìm thấy đơn hàng');
    }
    if (String(order.user) !== userId) {
      throw new ForbiddenException('Bạn không có quyền xác nhận đơn hàng này');
    }
    if (order.orderStatus !== OrderStatus.DELIVERED) {
      throw new BadRequestException('Đơn hàng chưa ở trạng thái Đã giao');
    }

    const updated = await this.orderRepository.updateById(orderId, {
      $set: { isReceived: true, receivedAt: new Date() },
    });
    if (!updated) {
      throw new NotFoundException('Không tìm thấy đơn hàng');
    }
    return updated;
  }

  async requestOrderReturn(
    orderId: string,
    userId: string,
    dto: ReturnOrderDto,
    files?: UploadedOrderReturnFiles,
  ): Promise<Order> {
    const order = await this.orderRepository.findById(orderId);
    if (!order) {
      throw new NotFoundException('Không tìm thấy đơn hàng');
    }
    assertCanReturnOrder(order, userId, SEVEN_DAYS_MS);

    let images = parseMediaArray(dto.images);
    let videos = parseMediaArray(dto.videos);

    if (files?.returnImages?.length) {
      if (files.returnImages.length > 6) {
        throw new BadRequestException('Tối đa 6 ảnh cho yêu cầu trả hàng');
      }
      images = await Promise.all(
        files.returnImages.map(async (file) => {
          await this.mediaService.ensureValidMedia(file.path, ['image']);
          await this.mediaService.reencodeImageInPlace(file.path, { maxWidth: 1080, maxSizeMB: 2 });
          return `/uploads/returns/${file.filename}`;
        }),
      );
    }

    if (files?.returnVideo?.length) {
      const videoFile = files.returnVideo[0];
      await this.mediaService.ensureValidMedia(videoFile.path, ['video']);
      videos = [`/uploads/returns/${videoFile.filename}`];
    }

    const returnCode = `RT${Math.floor(100000 + Math.random() * 900000)}`;
    const updated = await this.orderRepository.updateById(orderId, {
      $set: {
        orderStatus: OrderStatus.RETURNED,
        returnReason: dto.reason ?? '',
        returnImages: images,
        returnVideos: videos,
        returnStatus: ReturnStatus.PENDING,
        returnCode,
      },
    });
    if (!updated) {
      throw new NotFoundException('Không tìm thấy đơn hàng');
    }
    return updated;
  }

  async deleteOrder(orderId: string): Promise<{ message: string }> {
    const deleted = await this.orderRepository.deleteById(orderId);
    if (!deleted) {
      throw new NotFoundException('Không tìm thấy đơn hàng');
    }
    return { message: 'Đã xóa đơn hàng thành công' };
  }
}
