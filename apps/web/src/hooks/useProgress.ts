import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import type { ProgressLog, TransformationPhoto } from '@gymflow/shared';

export function useProgressLogs(memberId?: string) {
  return useQuery({
    queryKey: ['progress', memberId],
    queryFn: async () => {
      const { data } = await api.get<{ data: ProgressLog[] }>('/progress', {
        params: { memberId },
      });
      return data.data;
    },
  });
}

export function useLogProgress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: Omit<ProgressLog, 'id' | 'memberId' | 'recordedAt'>) => {
      const { data } = await api.post<{ data: ProgressLog }>('/progress', input);
      return data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['progress'] });
      toast.success('Progress logged successfully');
    },
    onError: () => toast.error('Failed to log progress'),
  });
}

export function useTransformationPhotos(memberId?: string) {
  return useQuery({
    queryKey: ['transformation', memberId],
    queryFn: async () => {
      const { data } = await api.get<{ data: TransformationPhoto[] }>('/progress/photos', {
        params: { memberId },
      });
      return data.data;
    },
  });
}

export function useUploadTransformationPhoto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (formData: FormData) => {
      const { data } = await api.post<{ data: TransformationPhoto }>('/progress/photos', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['transformation'] });
      toast.success('Photo uploaded successfully');
    },
    onError: () => toast.error('Failed to upload photo'),
  });
}
