// Mock data hook — no API calls in demo mode
import { MOCK_PROGRESS_LOGS, MOCK_TRANSFORMATION_PHOTOS } from '@/lib/mockData';
import type { ProgressLog, TransformationPhoto } from '@gymflow/shared';

export function useProgressLogs(_memberId?: string) {
  return { data: MOCK_PROGRESS_LOGS as ProgressLog[], isLoading: false, error: null };
}

export function useLogProgress() {
  return {
    mutate: (_input: unknown, opts?: { onSuccess?: () => void }) => {
      opts?.onSuccess?.();
    },
    isPending: false,
  };
}

export function useTransformationPhotos(_memberId?: string) {
  return { data: MOCK_TRANSFORMATION_PHOTOS as TransformationPhoto[], isLoading: false, error: null };
}

export function useUploadTransformationPhoto() {
  return {
    mutate: (_formData: FormData) => {},
    isPending: false,
  };
}
