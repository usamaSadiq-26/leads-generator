import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useSearchLeads, useExportLeads } from "@/hooks/use-leads";
import { searchSchema, type SearchRequest, type Lead } from "@shared/schema";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, 
  MapPin, 
  Briefcase, 
  Key, 
  Download, 
  Loader2, 
  Database,
  Info 
} from "lucide-react";

import { LeadCard } from "@/components/LeadCard";
import { SearchInput } from "@/components/ui/search-input";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export default function Dashboard() {
  const [results, setResults] = useState<Lead[]>([]);
  const [lastSearch, setLastSearch] = useState<SearchRequest | null>(null);
  
  const { mutate: search, isPending } = useSearchLeads();
  const { exportLeads } = useExportLeads();

  const form = useForm<SearchRequest>({
    resolver: zodResolver(searchSchema),
    defaultValues: {
      niche: "",
      city: "",
      apiKey: "",
    },
  });

  const onSubmit = (data: SearchRequest) => {
    setResults([]); // Clear previous results
    search(data, {
      onSuccess: (data) => {
        setResults(data);
        setLastSearch(form.getValues());
      },
    });
  };

  const handleExport = () => {
    if (lastSearch) {
      exportLeads(lastSearch);
    }
  };

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
      {/* Header Section */}
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-primary text-xs font-semibold uppercase tracking-wider mb-4">
            <Database className="w-3 h-3" />
            Lead Generation Tool
          </div>
          <h1 className="text-4xl md:text-5xl font-display font-extrabold text-slate-900 tracking-tight">
            Find Business Leads <span className="text-primary">Without Websites</span>
          </h1>
          <p className="mt-4 text-lg text-slate-600 text-balance">
            Automatically discover local businesses that need your web design & SEO services. 
            Enter a niche and city to get started.
          </p>
        </motion.div>
      </div>
      {/* Search Form Card */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1, duration: 0.5 }}
        className="max-w-4xl mx-auto"
      >
        <div className="glass-panel rounded-2xl p-6 md:p-8 relative overflow-hidden">
          {/* Decorative gradients */}
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-accent/10 rounded-full blur-3xl pointer-events-none" />

          <form onSubmit={form.handleSubmit(onSubmit)} className="relative z-10 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 ml-1">
                  Niche / Business Type
                </label>
                <SearchInput 
                  placeholder="e.g. Plumbers, Dentists, Roofers" 
                  icon={<Briefcase className="w-4 h-4" />}
                  {...form.register("niche")}
                />
                {form.formState.errors.niche && (
                  <p className="text-destructive text-xs ml-1">{form.formState.errors.niche.message}</p>
                )}
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 ml-1">
                  City / Location
                </label>
                <SearchInput 
                  placeholder="e.g. New York, NY" 
                  icon={<MapPin className="w-4 h-4" />}
                  {...form.register("city")}
                />
                {form.formState.errors.city && (
                  <p className="text-destructive text-xs ml-1">{form.formState.errors.city.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <label className="text-sm font-semibold text-slate-700 ml-1">SerpApi Key *
</label>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="w-3.5 h-3.5 text-muted-foreground cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Get a free key at serpapi.com to increase search limits</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <SearchInput 
                type="password"
                placeholder="Paste your API key here..." 
                icon={<Key className="w-4 h-4" />}
                {...form.register("apiKey")}
              />
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-4 justify-end">
              <Button 
                type="submit" 
                size="lg"
                disabled={isPending}
                className="w-full sm:w-auto px-8 rounded-xl font-semibold shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all"
              >
                {isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Extracting Data...
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4 mr-2" />
                    Start Extraction
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>
      </motion.div>
      {/* Results Section */}
      <AnimatePresence>
        {results.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
              <div>
                <h2 className="text-2xl font-display font-bold text-slate-900">Search Results</h2>
                <p className="text-slate-500">
                  Found <span className="font-bold text-accent">{results.length}</span> businesses without websites in {lastSearch?.city}
                </p>
              </div>
              
              <Button 
                onClick={handleExport}
                variant="outline"
                className="gap-2 border-slate-200 hover:bg-slate-50 hover:text-primary hover:border-primary/20 transition-all"
              >
                <Download className="w-4 h-4" />
                Download Excel
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {results.map((lead, index) => (
                <LeadCard key={index} lead={lead} index={index} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Empty State / Intro */}
      {!isPending && results.length === 0 && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center py-12 text-slate-400"
        >
          <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-100">
            <Search className="w-6 h-6 text-slate-300" />
          </div>
          <p>Enter your criteria above to start hunting for leads.</p>
        </motion.div>
      )}
    </div>
  );
}
