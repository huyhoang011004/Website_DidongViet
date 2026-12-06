import { useMemo, type ReactNode } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { branchesService } from '@/features/branches/branches.service';
import { httpClient } from '@/lib/http-client';
import { BranchScopeContext, type BranchScopeValue } from './branch-scope';

interface PublicSettingsResponse {
  multiBranchEnabled?: boolean;
  defaultBranchId?: string | null;
  data?: {
    multiBranchEnabled?: boolean;
    defaultBranchId?: string | null;
  };
}

async function fetchPublicSettings(): Promise<{
  multiBranchEnabled: boolean;
  defaultBranchId: string | null;
}> {
  try {
    const res = await httpClient.get<PublicSettingsResponse>('/settings/public');
    const payload = res.data ?? res;
    return {
      multiBranchEnabled: payload.multiBranchEnabled ?? true,
      defaultBranchId: payload.defaultBranchId ?? null,
    };
  } catch {
    return {
      multiBranchEnabled: true,
      defaultBranchId: null,
    };
  }
}

export function BranchScopeProvider({ children }: { children: ReactNode }) {
  const { branchId: urlBranchId } = useParams<{ branchId?: string }>();

  const settingsQuery = useQuery({
    queryKey: ['public-settings'],
    queryFn: fetchPublicSettings,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const multiBranchEnabled = settingsQuery.data?.multiBranchEnabled ?? true;
  const defaultBranchId = settingsQuery.data?.defaultBranchId ?? null;

  const activeBranchId = urlBranchId || (!multiBranchEnabled ? defaultBranchId : null);
  const isBranchLocked = Boolean(urlBranchId) || (!multiBranchEnabled && Boolean(defaultBranchId));

  const branchesQuery = useQuery({
    queryKey: ['admin', 'branches'],
    queryFn: branchesService.getAll,
    enabled: Boolean(activeBranchId),
    staleTime: 5 * 60 * 1000,
  });

  const activeBranchName = useMemo(() => {
    if (!activeBranchId) return null;
    const found = (branchesQuery.data ?? []).find((b) => b._id === activeBranchId);
    return found?.name ?? null;
  }, [activeBranchId, branchesQuery.data]);

  const value = useMemo<BranchScopeValue>(
    () => ({
      activeBranchId,
      activeBranchName,
      isBranchLocked,
      multiBranchEnabled,
      defaultBranchId,
    }),
    [activeBranchId, activeBranchName, isBranchLocked, multiBranchEnabled, defaultBranchId],
  );

  return (
    <BranchScopeContext.Provider value={value}>
      {children}
    </BranchScopeContext.Provider>
  );
}
