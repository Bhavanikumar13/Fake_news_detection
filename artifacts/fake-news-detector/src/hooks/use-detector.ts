import { useQueryClient } from "@tanstack/react-query";
import { 
  useAnalyzeArticle as useGeneratedAnalyzeArticle,
  useAnalyzeCsv as useGeneratedAnalyzeCsv,
  getGetHistoryQueryKey,
  getGetStatsQueryKey
} from "@workspace/api-client-react";

// Wrappers around generated hooks to handle cache invalidation globally

export function useAnalyzeArticle() {
  const queryClient = useQueryClient();
  
  return useGeneratedAnalyzeArticle({
    mutation: {
      onSuccess: () => {
        // Invalidate history and stats when a new article is analyzed
        queryClient.invalidateQueries({ queryKey: getGetHistoryQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
      }
    }
  });
}

export function useAnalyzeCsv() {
  const queryClient = useQueryClient();
  
  return useGeneratedAnalyzeCsv({
    mutation: {
      onSuccess: () => {
        // Invalidate history and stats when a new dataset is analyzed
        queryClient.invalidateQueries({ queryKey: getGetHistoryQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
      }
    }
  });
}
