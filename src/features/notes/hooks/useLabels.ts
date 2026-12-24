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

  return useMutation<
    { label?: Label },
    Error,
    { name: string },
    { previousLabels?: Label[] }
  >({
    mutationFn: async ({ name }) => {
      const { data } = await api.post<{ label?: Label }>(LABELS.create, { name });
      return data;
    },
    onMutate: async ({ name }) => {
      await queryClient.cancelQueries({ queryKey: ['labels'] });
      const previousLabels = queryClient.getQueryData<Label[]>(['labels']);
      const now = new Date().toISOString();
      const optimisticLabel: Label = {
        id: `temp-label-${Date.now()}`,
        userId: '',
        name,
        createdAt: now,
        updatedAt: now,
      };
      queryClient.setQueryData<Label[]>(['labels'], (old = []) => [
        ...old,
        optimisticLabel,
      ]);
      return { previousLabels };
    },
    onError: (_err, _vars, context) => {
      if (context?.previousLabels) {
        queryClient.setQueryData(['labels'], context.previousLabels);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['labels'] });
    },
  });
}

export function useDeleteLabel() {
  const queryClient = useQueryClient();

  return useMutation<unknown, Error, string, { previousLabels?: Label[] }>({
    mutationFn: async (id) => {
      const { data } = await api.delete(LABELS.delete(id));
      return data;
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['labels'] });
      const previousLabels = queryClient.getQueryData<Label[]>(['labels']);
      queryClient.setQueryData<Label[]>(['labels'], (old = []) =>
        old.filter((label) => label.id !== id)
      );
      return { previousLabels };
    },
    onError: (_err, _id, context) => {
      if (context?.previousLabels) {
        queryClient.setQueryData(['labels'], context.previousLabels);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['labels'] });
      void queryClient.invalidateQueries({ queryKey: ['notes'] });
    },
  });
}
