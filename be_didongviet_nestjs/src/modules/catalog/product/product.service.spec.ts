import { jest } from '@jest/globals';
import { NotFoundException } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import { Types } from 'mongoose';
import type { CategoryRepository } from '../category/repositories/category.repository';
import type { ProductPublicService as ProductPublicServiceType } from './product-public.service';
import type { ProductRepository } from './repositories/product.repository';
import { ProductCondition, type Product } from './schemas/product.schema';

jest.unstable_mockModule('@nestjs/config', () => ({
  ConfigService: class ConfigService {},
}));

let ProductPublicServiceCtor: typeof ProductPublicServiceType;

beforeAll(async () => {
  ({ ProductPublicService: ProductPublicServiceCtor } = await import('./product-public.service'));
});

function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    _id: new Types.ObjectId(),
    name: 'iPhone 16 Pro Max',
    slug: 'iphone-16-pro-max',
    images: [{ url: '/uploads/products/p1.jpg', isUploaded: true, isThumbnail: true, alt: 'p1' }],
    video: null,
    category: new Types.ObjectId(),
    brand: 'Apple',
    condition: ProductCondition.NEW,
    warrantyPeriod: '12 tháng',
    ratingsAverage: 0,
    ratingsCount: 0,
    discountDMember: 1,
    tradeInBonus: 0,
    variants: [
      {
        color: 'Titan',
        ram: '8GB',
        rom: '256GB',
        price: 34990000,
        salePrice: 32990000,
        importPrice: 28000000,
        sku: 'IP16PM-256',
      },
    ],
    isActive: true,
    inventories: [],
    ...overrides,
  };
}

describe('ProductPublicService', () => {
  let service: ProductPublicServiceType;
  let productRepository: {
    findPaginatedWithRelations: jest.Mock<
      (
        filter: Record<string, unknown>,
        options: { page: number; limit: number },
      ) => Promise<{ items: Product[]; total: number }>
    >;
    findOneWithRelations: jest.Mock<(filter: Record<string, unknown>) => Promise<Product | null>>;
    findManyWithRelations: jest.Mock<
      (filter: Record<string, unknown>, options?: unknown) => Promise<Product[]>
    >;
    searchByRegexAggregation: jest.Mock<(q: string, limit: number) => Promise<unknown[]>>;
    findOne: jest.Mock<(filter: Record<string, unknown>) => Promise<Product | null>>;
  };
  let categoryRepository: {
    findById: jest.Mock<(id: string) => Promise<unknown>>;
    findBySlug: jest.Mock<(slug: string) => Promise<unknown>>;
    findMany: jest.Mock<(...args: unknown[]) => Promise<Array<{ _id: Types.ObjectId }>>>;
  };

  beforeEach(() => {
    productRepository = {
      findPaginatedWithRelations: jest.fn(),
      findOneWithRelations: jest.fn(),
      findManyWithRelations: jest.fn(),
      searchByRegexAggregation: jest.fn(),
      findOne: jest.fn(),
    };
    categoryRepository = {
      findById: jest.fn(),
      findBySlug: jest.fn(),
      findMany: jest.fn(),
    };
    const configService = {
      get: jest.fn(() => 'http://localhost:5000'),
    } as unknown as ConfigService;

    service = new ProductPublicServiceCtor(
      productRepository as unknown as ProductRepository,
      categoryRepository as unknown as CategoryRepository,
      configService,
    );
  });

  it('escape ký tự regex đặc biệt và cap limit <= 100 khi getAllProducts', async () => {
    productRepository.findPaginatedWithRelations.mockResolvedValue({
      items: [makeProduct()],
      total: 1,
    });

    const result = await service.getAllProducts({
      page: 1,
      limit: 999,
      search: 'iPhone (16)+',
    });

    expect(result.totalProducts).toBe(1);
    const [filter, options] = productRepository.findPaginatedWithRelations.mock.calls[0];
    expect(options.limit).toBe(100);
    const orClauses = filter.$or as Array<{ name: RegExp }>;
    expect(orClauses[0].name.source).toContain('\\(16\\)\\+');
  });

  it('trả về mảng rỗng khi searchProducts có q rỗng', async () => {
    const result = await service.searchProducts({ q: '   ' });
    expect(result).toEqual([]);
    expect(productRepository.searchByRegexAggregation).not.toHaveBeenCalled();
  });

  it('tính finalPrice cho D.Member khi getProductById', async () => {
    productRepository.findOneWithRelations.mockResolvedValue(
      makeProduct({ discountDMember: 2, tradeInBonus: 500000 }),
    );

    const product = await service.getProductById(String(new Types.ObjectId()), { isDMember: true });
    // 32990000 - 2% = 32330200 - 500000 = 31830200
    expect(product.finalPrice).toBe(31830200);
  });

  it('ném NotFoundException khi getProductById không tìm thấy', async () => {
    productRepository.findOneWithRelations.mockResolvedValue(null);
    await expect(service.getProductById('khong-ton-tai')).rejects.toThrow(NotFoundException);
  });
});
