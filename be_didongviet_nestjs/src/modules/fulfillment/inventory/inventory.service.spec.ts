import { jest } from '@jest/globals';
import {
  BadRequestException,
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { GUARDS_METADATA } from '@nestjs/common/constants';
import type { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import type { JwtService } from '@nestjs/jwt';
import { Model, Types } from 'mongoose';
import type { JwtAuthGuard as JwtAuthGuardType } from '../../../common/guards/jwt-auth.guard';
import { ROLES_KEY } from '../../../common/guards/roles.decorator';
import { RolesGuard } from '../../../common/guards/roles.guard';
import type { AccountRepository } from '../../auth-user/account/repositories/account.repository';
import { AccountRole } from '../../auth-user/account/schemas/account.schema';
import type { CategoryRepository } from '../../catalog/category/repositories/category.repository';
import type { ProductRepository } from '../../catalog/product/repositories/product.repository';
import { ProductCondition, type Product } from '../../catalog/product/schemas/product.schema';
import type { BranchRepository } from '../branch/repositories/branch.repository';
import type { InventoryQueryService as InventoryQueryServiceType } from './inventory-query.service';
import type { InventoryReceiptService as InventoryReceiptServiceType } from './inventory-receipt.service';
import type { InventoryController as InventoryControllerType } from './inventory.controller';
import {
  DEFAULT_LOW_STOCK_THRESHOLD,
  GLOBAL_CONFIG_SKU,
  InventoryRepository,
} from './repositories/inventory.repository';
import type { StockReceiptRepository } from './repositories/stock-receipt.repository';
import { Inventory } from './schemas/inventory.schema';
import { StockReceiptStatus, type StockReceipt } from './schemas/stock-receipt.schema';

jest.unstable_mockModule('@nestjs/config', () => ({
  ConfigService: class ConfigService {},
}));
jest.unstable_mockModule('@nestjs/jwt', () => ({
  JwtService: class JwtService {},
}));

let InventoryQueryServiceCtor: typeof InventoryQueryServiceType;
let InventoryReceiptServiceCtor: typeof InventoryReceiptServiceType;
let InventoryControllerCtor: typeof InventoryControllerType;
let JwtAuthGuardCtor: typeof JwtAuthGuardType;

beforeAll(async () => {
  ({ InventoryQueryService: InventoryQueryServiceCtor } = await import('./inventory-query.service'));
  ({ InventoryReceiptService: InventoryReceiptServiceCtor } = await import(
    './inventory-receipt.service'
  ));
  ({ InventoryController: InventoryControllerCtor } = await import('./inventory.controller'));
  ({ JwtAuthGuard: JwtAuthGuardCtor } = await import('../../../common/guards/jwt-auth.guard'));
});

function createProductFixture(id: Types.ObjectId, name: string, sku: string, stock: number): Product {
  return {
    _id: id,
    name,
    slug: name.toLowerCase().replace(/\s+/g, '-'),
    images: [{ url: '/uploads/test.jpg', isUploaded: true, isThumbnail: true, alt: name }],
    category: new Types.ObjectId(),
    brand: 'Apple',
    condition: ProductCondition.NEW,
    warrantyPeriod: '12 tháng',
    ratingsAverage: 0,
    ratingsCount: 0,
    discountDMember: 1,
    tradeInBonus: 0,
    variants: [{ color: 'Đen', price: 20000000, importPrice: 18000000, sku }],
    isActive: true,
    inventories: [{ product: id, sku, branch: new Types.ObjectId(), stock }],
  };
}

describe('Inventory Module (Query, Receipt Transactions, Repository Aggregation, Guards)', () => {
  const branchId = new Types.ObjectId();
  const productId = new Types.ObjectId();
  const receiptId = new Types.ObjectId();

  describe('InventoryRepository - Aggregation & GLOBAL_CONFIG_DUMMY fallback', () => {
    it('xây dựng MongoDB Aggregation pipeline ($lookup, $filter, $facet) cho low-stock & out-of-stock', async () => {
      const zeroStockProduct = createProductFixture(new Types.ObjectId(), 'Zero Stock', 'SKU-0', 0);
      const lowStockProduct = createProductFixture(new Types.ObjectId(), 'Low Stock', 'SKU-3', 3);

      const toArrayMock = jest
        .fn<() => Promise<unknown[]>>()
        .mockResolvedValue([{ total: [{ count: 1 }], paginatedData: [lowStockProduct] }]);
      const aggregateMock = jest.fn(() => ({ toArray: toArrayMock }));

      const mockModel = {
        db: {
          collection: jest.fn(() => ({ aggregate: aggregateMock })),
        },
        findOne: jest.fn(),
      } as unknown as Model<Inventory>;

      const repo = new InventoryRepository(mockModel);
      const result = await repo.aggregateProductsByStockStatus({
        categoryFilter: {},
        targetBranchIds: [branchId],
        threshold: 5,
        stockFilter: 'low-stock',
        page: 1,
        limit: 10,
      });

      expect(result.total).toBe(1);
      expect(result.items).toHaveLength(1);
      expect(result.items[0]?.name).toBe('Low Stock');
      expect(zeroStockProduct.inventories?.[0]?.stock).toBe(0);

      const pipeline = (aggregateMock.mock.calls as unknown[][])[0]?.[0] as Record<
        string,
        unknown
      >[];
      expect(pipeline.some((stage) => '$lookup' in stage)).toBe(true);
      expect(pipeline.some((stage) => '$facet' in stage)).toBe(true);
      const matchStatusStage = pipeline.find(
        (stage) =>
          '$match' in stage &&
          typeof stage.$match === 'object' &&
          stage.$match !== null &&
          'overallStatus' in (stage.$match as Record<string, unknown>),
      );
      expect(matchStatusStage).toEqual({ $match: { overallStatus: 'low-stock' } });
    });

    it('fallback GLOBAL_CONFIG_DUMMY -> bất kỳ config -> mặc định 5 cho lowStockThreshold', async () => {
      const repo = new InventoryRepository({} as Model<Inventory>);
      const findOneSpy = jest
        .spyOn(repo, 'findOne')
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce({ lowStockThreshold: 8 } as Inventory);

      const legacy = await repo.getLowStockConfig();
      expect(findOneSpy).toHaveBeenNthCalledWith(1, { sku: GLOBAL_CONFIG_SKU });
      expect(findOneSpy).toHaveBeenNthCalledWith(2, {});
      expect(legacy.lowStockThreshold).toBe(8);

      findOneSpy.mockResolvedValueOnce(null).mockResolvedValueOnce(null);
      const fallback = await repo.getLowStockConfig();
      expect(fallback.lowStockThreshold).toBe(DEFAULT_LOW_STOCK_THRESHOLD);
    });
  });

  describe('InventoryQueryService - low-stock & out-of-stock', () => {
    it('trả về danh sách low-stock và out-of-stock theo kết quả aggregation', async () => {
      const lowProduct = createProductFixture(new Types.ObjectId(), 'iPhone 15 Low', 'IP15-LOW', 2);
      const outProduct = createProductFixture(new Types.ObjectId(), 'iPhone 15 Out', 'IP15-OUT', 0);

      const inventoryRepository = {
        getLowStockConfig: jest
          .fn<() => Promise<{ lowStockThreshold: number }>>()
          .mockResolvedValue({ lowStockThreshold: 5 }),
        aggregateProductsByStockStatus: jest
          .fn<() => Promise<{ items: Product[]; total: number }>>()
          .mockResolvedValueOnce({ items: [lowProduct], total: 1 })
          .mockResolvedValueOnce({ items: [outProduct], total: 1 }),
      };
      const branchRepository = {
        findMany: jest.fn<() => Promise<Array<{ _id: Types.ObjectId }>>>().mockResolvedValue([
          { _id: branchId },
        ]),
      };
      const categoryRepository = {
        findById: jest.fn(),
        findBySlug: jest.fn(),
        findMany: jest.fn(),
      };
      const productRepository = {
        findById: jest.fn(),
        findOneWithRelations: jest.fn(),
      };
      const configService = { get: jest.fn(() => 'http://localhost:5000') } as unknown as ConfigService;

      const service = new InventoryQueryServiceCtor(
        inventoryRepository as unknown as InventoryRepository,
        branchRepository as unknown as BranchRepository,
        categoryRepository as unknown as CategoryRepository,
        productRepository as unknown as ProductRepository,
        configService,
      );

      const lowRes = await service.getLowStockProducts({ page: 1, limit: 10 });
      expect(lowRes.threshold).toBe(5);
      expect(lowRes.pagination.totalItems).toBe(1);
      expect(lowRes.products[0]?.name).toBe('iPhone 15 Low');

      const outRes = await service.getOutOfStockProducts({ page: 1, limit: 10 });
      expect(outRes.pagination.totalItems).toBe(1);
      expect(outRes.products[0]?.name).toBe('iPhone 15 Out');
    });
  });

  describe('InventoryReceiptService - MongoDB Transactions', () => {
    let mockSession: {
      withTransaction: jest.Mock<(fn: () => Promise<void>) => Promise<void>>;
      endSession: jest.Mock<() => Promise<void>>;
    };
    let stockReceiptRepository: {
      startSession: jest.Mock<() => Promise<unknown>>;
      generateReceiptNumber: jest.Mock<() => Promise<string>>;
      create: jest.Mock<(data: Partial<StockReceipt>) => Promise<StockReceipt>>;
      findByIdPopulated: jest.Mock<() => Promise<StockReceipt | null>>;
      findById: jest.Mock<() => Promise<StockReceipt | null>>;
      updateById: jest.Mock<() => Promise<StockReceipt | null>>;
      paginateReceipts: jest.Mock<() => Promise<unknown>>;
    };
    let inventoryRepository: {
      incrementStock: jest.Mock<() => Promise<unknown>>;
      findByProductSkuBranch: jest.Mock<() => Promise<Inventory | null>>;
      upsertStock: jest.Mock<() => Promise<unknown>>;
    };
    let productRepository: {
      findById: jest.Mock<() => Promise<Product | null>>;
    };
    let receiptService: InventoryReceiptServiceType;

    beforeEach(() => {
      mockSession = {
        withTransaction: jest.fn(async (fn: () => Promise<void>) => {
          await fn();
        }),
        endSession: jest.fn<() => Promise<void>>().mockResolvedValue(undefined),
      };
      stockReceiptRepository = {
        startSession: jest.fn<() => Promise<unknown>>().mockResolvedValue(mockSession),
        generateReceiptNumber: jest.fn<() => Promise<string>>().mockResolvedValue('SR-2026-001'),
        create: jest.fn<(data: Partial<StockReceipt>) => Promise<StockReceipt>>(),
        findByIdPopulated: jest.fn<() => Promise<StockReceipt | null>>(),
        findById: jest.fn<() => Promise<StockReceipt | null>>(),
        updateById: jest.fn<() => Promise<StockReceipt | null>>(),
        paginateReceipts: jest.fn<() => Promise<unknown>>(),
      };
      inventoryRepository = {
        incrementStock: jest.fn<() => Promise<unknown>>().mockResolvedValue(null),
        findByProductSkuBranch: jest.fn<() => Promise<Inventory | null>>(),
        upsertStock: jest.fn<() => Promise<unknown>>().mockResolvedValue(null),
      };
      productRepository = {
        findById: jest.fn<() => Promise<Product | null>>(),
      };

      receiptService = new InventoryReceiptServiceCtor(
        stockReceiptRepository as unknown as StockReceiptRepository,
        inventoryRepository as unknown as InventoryRepository,
        productRepository as unknown as ProductRepository,
      );
    });

    it('createStockReceipt chạy trong MongoDB transaction và cộng tồn kho', async () => {
      const product = createProductFixture(productId, 'iPhone 16', 'IP16-BLK', 10);
      const createdReceipt: StockReceipt = {
        _id: receiptId,
        receiptNumber: 'SR-2026-001',
        product: productId,
        variantIndex: 0,
        branch: branchId,
        quantity: 5,
        notes: 'Nhập thêm',
        receiptDate: new Date(),
        status: StockReceiptStatus.COMPLETED,
      };

      productRepository.findById.mockResolvedValue(product);
      stockReceiptRepository.create.mockResolvedValue(createdReceipt);
      stockReceiptRepository.findByIdPopulated.mockResolvedValue(createdReceipt);

      const res = await receiptService.createStockReceipt({
        productId: String(productId),
        variantIndex: 0,
        branchId: String(branchId),
        quantity: 5,
        notes: 'Nhập thêm',
      });

      expect(mockSession.withTransaction).toHaveBeenCalledTimes(1);
      expect(mockSession.endSession).toHaveBeenCalledTimes(1);
      expect(inventoryRepository.incrementStock).toHaveBeenCalledWith(
        productId,
        'IP16-BLK',
        branchId,
        5,
        mockSession,
      );
      expect(res.receiptNumber).toBe('SR-2026-001');
    });

    it('cancelStockReceipt chạy trong MongoDB transaction, hoàn lại tồn kho và đổi status cancelled', async () => {
      const product = createProductFixture(productId, 'iPhone 16', 'IP16-BLK', 15);
      const existingReceipt: StockReceipt = {
        _id: receiptId,
        receiptNumber: 'SR-2026-001',
        product: productId,
        variantIndex: 0,
        branch: branchId,
        quantity: 5,
        notes: '',
        receiptDate: new Date(),
        status: StockReceiptStatus.COMPLETED,
      };
      const cancelledReceipt: StockReceipt = {
        ...existingReceipt,
        status: StockReceiptStatus.CANCELLED,
      };

      stockReceiptRepository.findById.mockResolvedValue(existingReceipt);
      productRepository.findById.mockResolvedValue(product);
      inventoryRepository.findByProductSkuBranch.mockResolvedValue({
        _id: new Types.ObjectId(),
        product: productId,
        sku: 'IP16-BLK',
        branch: branchId,
        stock: 15,
        lowStockThreshold: 5,
      });
      stockReceiptRepository.updateById.mockResolvedValue(cancelledReceipt);

      const res = await receiptService.cancelStockReceipt(String(receiptId));

      expect(mockSession.withTransaction).toHaveBeenCalledTimes(1);
      expect(mockSession.endSession).toHaveBeenCalledTimes(1);
      expect(inventoryRepository.upsertStock).toHaveBeenCalledWith(
        productId,
        'IP16-BLK',
        branchId,
        10,
        mockSession,
      );
      expect(res.status).toBe(StockReceiptStatus.CANCELLED);
    });

    it('cancelStockReceipt ném BadRequestException nếu phiếu đã bị huỷ', async () => {
      stockReceiptRepository.findById.mockResolvedValue({
        _id: receiptId,
        receiptNumber: 'SR-2026-001',
        product: productId,
        variantIndex: 0,
        branch: branchId,
        quantity: 5,
        notes: '',
        receiptDate: new Date(),
        status: StockReceiptStatus.CANCELLED,
      });

      await expect(receiptService.cancelStockReceipt(String(receiptId))).rejects.toThrow(
        BadRequestException,
      );
      expect(mockSession.endSession).toHaveBeenCalledTimes(1);
    });
  });

  describe('Security Guards trên InventoryController', () => {
    it('InventoryController khóa bằng JwtAuthGuard, RolesGuard và @Roles(ADMIN, STAFF)', async () => {
      const guards = Reflect.getMetadata(GUARDS_METADATA, InventoryControllerCtor) as unknown[];
      expect(guards).toEqual([JwtAuthGuardCtor, RolesGuard]);

      const roles = Reflect.getMetadata(ROLES_KEY, InventoryControllerCtor) as AccountRole[];
      expect(roles).toEqual([AccountRole.ADMIN, AccountRole.STAFF]);

      const reflector = new Reflector();
      const rolesGuard = new RolesGuard(reflector);
      const handler = InventoryControllerCtor.prototype.getLowStockProducts;

      const userCtx = {
        switchToHttp: () => ({ getRequest: () => ({ user: { role: AccountRole.USER } }) }),
        getHandler: () => handler,
        getClass: () => InventoryControllerCtor,
      } as unknown as ExecutionContext;
      expect(() => rolesGuard.canActivate(userCtx)).toThrow(ForbiddenException);

      const staffCtx = {
        switchToHttp: () => ({ getRequest: () => ({ user: { role: AccountRole.STAFF } }) }),
        getHandler: () => handler,
        getClass: () => InventoryControllerCtor,
      } as unknown as ExecutionContext;
      expect(rolesGuard.canActivate(staffCtx)).toBe(true);

      const jwtGuard = new JwtAuthGuardCtor(
        { verifyAsync: jest.fn() } as unknown as JwtService,
        { getOrThrow: jest.fn() } as unknown as ConfigService,
        { findById: jest.fn() } as unknown as AccountRepository,
      );
      const unauthCtx = {
        switchToHttp: () => ({ getRequest: () => ({ headers: {} }) }),
        getHandler: () => handler,
        getClass: () => InventoryControllerCtor,
      } as unknown as ExecutionContext;
      await expect(jwtGuard.canActivate(unauthCtx)).rejects.toThrow(UnauthorizedException);
    });
  });
});
