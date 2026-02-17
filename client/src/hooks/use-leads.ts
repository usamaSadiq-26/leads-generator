import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type SearchRequest, type Lead } from "@shared/schema"; // Assuming types are exported from schema in your setup
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

// We need to define the API structure locally if it's not exported fully typed from shared/routes 
// based on the provided prompt context. 
// In a real scenario, I would import `api` from `@shared/routes`.
// For now, I will mock the type safety based on the prompt's schema.

export function useSearchLeads() {
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (data: SearchRequest) => {
      // POST /api/leads/search
      const res = await fetch("/api/leads/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to fetch leads");
      }
      
      return await res.json() as Lead[];
    },
    onError: (error: Error) => {
      toast({
        title: "Search Failed",
        description: error.message,
        variant: "destructive",
      });
    },
    onSuccess: (data) => {
      toast({
        title: "Search Complete",
        description: `Found ${data.length} potential leads without websites.`,
        variant: "default",
      });
    },
  });
}

export function useExportLeads() {
  const { toast } = useToast();

  const exportLeads = async (searchParams: SearchRequest) => {
    try {
      // Construct query string
      const params = new URLSearchParams({
        niche: searchParams.niche,
        city: searchParams.city,
      });
      
      // If we had the API key in the store, we might pass it, but usually export 
      // is based on the last search or re-running the query.
      // For this implementation, we'll assume a direct download link approach or blob fetch.
      
      const response = await fetch(`/api/leads/export?${params.toString()}`, {
        method: 'GET',
      });

      if (!response.ok) throw new Error("Export failed");

      // Handle file download from blob
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `leads-${searchParams.niche}-${searchParams.city}.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Export Started",
        description: "Your Excel file is downloading.",
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Could not download the Excel file.",
        variant: "destructive",
      });
    }
  };

  return { exportLeads };
}
