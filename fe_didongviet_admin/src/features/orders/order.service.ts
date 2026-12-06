import { httpClient } from '@/lib/http-client';
import type { AdminOrder } from './order.types';

interface PaginatedOrdersPayload {
  items?: AdminOrder[];
  total?: number;
  page?: number;
  limit?: number;
}

type RawOrdersResponse =
  | AdminOrder[]
  | PaginatedOrdersPayload
  | {
      success?: boolean;
      data?: AdminOrder[] | PaginatedOrdersPayload;
    };

interface OrderMutationResponse {
  success?: boolean;
  message?: string;
}

const LEGACY_STATUS_MAP: Record<string, string> = {
  'Đang xử lý': 'Chờ xác nhận',
  'Đã xác nhận': 'Chờ lấy hàng',
  'Đang giao hàng': 'Đang giao',
  'Đã hoàn thành': 'Đã giao',
};

function normalizeOrder(order: AdminOrder): AdminOrder {
  const raw = order.orderStatus || '';
  return {
    ...order,
    orderStatus: LEGACY_STATUS_MAP[raw] || raw || 'Chờ xác nhận',
  };
}

export const orderService = {
  async getAll(branchId?: string | null): Promise<AdminOrder[]> {
    const res = await httpClient.get<RawOrdersResponse>('/orders', {
      params: { branchId: branchId || undefined },
    });
    if (Array.isArray(res)) return res.map(normalizeOrder);
    if ('items' in res && Array.isArray(res.items)) return res.items.map(normalizeOrder);
    if ('data' in res && res.data) {
      if (Array.isArray(res.data)) return res.data.map(normalizeOrder);
      if ('items' in res.data && Array.isArray(res.data.items)) {
        return res.data.items.map(normalizeOrder);
      }
    }
    return [];
  },

  updateStatus(id: string, status: string): Promise<OrderMutationResponse> {
    return httpClient.put<OrderMutationResponse>(`/orders/${id}/status`, { status });
  },

  markDelivered(id: string): Promise<OrderMutationResponse> {
    return httpClient.put<OrderMutationResponse>(`/orders/${id}/deliver`);
  },

  remove(id: string): Promise<OrderMutationResponse> {
    return httpClient.delete<OrderMutationResponse>(`/orders/${id}`);
  },
};
