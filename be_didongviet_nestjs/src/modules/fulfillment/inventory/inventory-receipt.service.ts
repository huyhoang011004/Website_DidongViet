import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Types } from 'mongoose';
import { ProductRepository } from '../../catalog/product/repositories/product.repository';
import { Product } from '../../catalog/product/schemas/product.schema';
import { CreateStockReceiptDto } from './dto/inventory-mutation.dto';
import { GetStockReceiptsQueryDto } from './dto/inventory-query.dto';
import { InventoryPaginationMeta } from './inventory-query.service';
import { InventoryRepository } from './repositories/inventory.repository';
import { StockReceiptRepository } from './repositories/stock-receipt.repository';
import { StockReceipt, StockReceiptStatus } from './schemas/stock-receipt.schema';

export interface StockReceiptsListResult {
  receipts: StockReceipt[];
  pagination: InventoryPaginationMeta;
}

@Injectable()
export class InventoryReceiptService {
  constructor(
    private readonly stockReceiptRepository: StockReceiptRepository,
    private readonly inventoryRepository: InventoryRepository,
    private readonly productRepository: ProductRepository,
  ) {}

  async createStockReceipt(
    dto: CreateStockReceiptDto,
    createdBy?: Types.ObjectId | string,
  ): Promise<StockReceipt> {
    const session = await this.stockReceiptRepository.startSession();
    let createdReceiptId: Types.ObjectId | undefined;

    try {
      await session.withTransaction(async () => {
        const product = (await this.productRepository.findById(dto.productId, {
          session,
        })) as Product | null;
        if (!product) {
          throw new NotFoundException('Không tìm thấy sản phẩm');
        }

        const variant = product.variants[dto.variantIndex];
        if (!variant) {
          throw new NotFoundException('Không tìm thấy phiên bản sản phẩm');
        }

        const productObjectId = new Types.ObjectId(dto.productId);
        const branchObjectId = new Types.ObjectId(dto.branchId);
        const receiptNumber = await this.stockReceiptRepository.generateReceiptNumber(session);

        const created = await this.stockReceiptRepository.create(
          {
            receiptNumber,
            product: productObjectId,
            variantIndex: dto.variantIndex,
            branch: branchObjectId,
            quantity: dto.quantity,
            notes: dto.notes ?? '',
            createdBy: createdBy ? new Types.ObjectId(String(createdBy)) : undefined,
            status: StockReceiptStatus.COMPLETED,
          },
          session,
        );
        createdReceiptId = created._id;

        await this.inventoryRepository.incrementStock(
          productObjectId,
          variant.sku,
          branchObjectId,
          dto.quantity,
          session,
        );
      });
    } finally {
      await session.endSession();
    }

    if (!createdReceiptId) {
      throw new BadRequestException('Không thể tạo phiếu nhập kho');
    }

    const populated = await this.stockReceiptRepository.findByIdPopulated(createdReceiptId);
    if (!populated) {
      throw new NotFoundException('Không tìm thấy phiếu nhập kho sau khi tạo');
    }

    return populated;
  }

  async getStockReceipts(query: GetStockReceiptsQueryDto): Promise<StockReceiptsListResult> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const filter: Record<string, unknown> = {};
    if (query.branch) {
      filter.branch = new Types.ObjectId(query.branch);
    }
    if (query.product) {
      filter.product = new Types.ObjectId(query.product);
    }

    const paginated = await this.stockReceiptRepository.paginateReceipts(filter, page, limit);

    return {
      receipts: paginated.items,
      pagination: {
        page: paginated.page,
        limit: paginated.limit,
        totalItems: paginated.total,
        totalPages: paginated.totalPages,
      },
    };
  }

  async cancelStockReceipt(receiptId: string): Promise<StockReceipt> {
    const session = await this.stockReceiptRepository.startSession();
    let updatedReceipt: StockReceipt | null = null;

    try {
      await session.withTransaction(async () => {
        const receipt = (await this.stockReceiptRepository.findById(receiptId, {
          session,
        })) as StockReceipt | null;
        if (!receipt) {
          throw new NotFoundException('Không tìm thấy phiếu nhập kho');
        }

        if (receipt.status === StockReceiptStatus.CANCELLED) {
          throw new BadRequestException('Phiếu nhập kho đã bị huỷ');
        }

        if (receipt.status === StockReceiptStatus.COMPLETED) {
          const product = (await this.productRepository.findById(receipt.product, {
            session,
          })) as Product | null;
          const variant = product?.variants[receipt.variantIndex];

          if (variant) {
            const inventoryItem = await this.inventoryRepository.findByProductSkuBranch(
              receipt.product,
              variant.sku,
              receipt.branch,
              session,
            );

            if (inventoryItem) {
              const revertedStock = Math.max(0, inventoryItem.stock - receipt.quantity);
              await this.inventoryRepository.upsertStock(
                receipt.product,
                variant.sku,
                receipt.branch,
                revertedStock,
                session,
              );
            }
          }
        }

        updatedReceipt = await this.stockReceiptRepository.updateById(
          receiptId,
          { $set: { status: StockReceiptStatus.CANCELLED } },
          { session },
        );
      });
    } finally {
      await session.endSession();
    }

    if (!updatedReceipt) {
      throw new NotFoundException('Không tìm thấy phiếu nhập kho');
    }

    return updatedReceipt;
  }
}
