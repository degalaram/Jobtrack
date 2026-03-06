import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import type { AnalyzeInput, OptimizeInput } from "@shared/routes";

export function useAnalyzeResume() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: AnalyzeInput) => {
      const res = await fetch(api.resume.analyze.path, {
        method: api.resume.analyze.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      
      if (!res.ok) {
        if (res.status === 400) {
          const error = api.resume.analyze.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to analyze resume");
      }
      
      return api.resume.analyze.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      // Invalidate history if we were using it
      queryClient.invalidateQueries({ queryKey: [api.history.list.path] });
    }
  });
}

export function useOptimizeSection() {
  return useMutation({
    mutationFn: async (data: OptimizeInput) => {
      const res = await fetch(api.resume.optimizeSection.path, {
        method: api.resume.optimizeSection.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      
      if (!res.ok) {
        if (res.status === 400) {
          const error = api.resume.optimizeSection.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to optimize section");
      }
      
      return api.resume.optimizeSection.responses[200].parse(await res.json());
    },
  });
}
