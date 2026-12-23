import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { LABELS } from '@/constants/api.constant';
import api from '@/lib/axios';
import type { Label } from '@/types/note.types';

interface LabelsResponse {
  labels?: Label[];
}

export function useLabels(enabled = true) {
  return useQuery<Label[]>({
    queryKey: ['labels'],
    queryFn: async () => {
      const { data } = await api.get<LabelsResponse>(LABELS.getAll);
      return data.labels ?? [];
    },
    enabled,
  });
}

export function useCreateLabel() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ name }: { name: string }) => {
      const { data } = await api.post<{ label?: Label }>(LABELS.create, { name });
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['labels'] });
    },
  });
}
