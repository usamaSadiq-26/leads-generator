import { Lead } from "@shared/schema";
import { Building2, MapPin, Phone, Star } from "lucide-react";
import { motion } from "framer-motion";

interface LeadCardProps {
  lead: Lead;
  index: number;
}

export function LeadCard({ lead, index }: LeadCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      className="glass-card rounded-xl p-5 flex flex-col justify-between group h-full bg-white hover:bg-slate-50 border border-slate-100"
    >
      <div>
        <div className="flex items-start justify-between mb-2">
          <div className="p-2 bg-primary/10 rounded-lg text-primary mb-3 group-hover:bg-primary group-hover:text-white transition-colors duration-300">
            <Building2 className="w-5 h-5" />
          </div>
          {lead.rating && (
            <div className="flex items-center gap-1 text-amber-500 font-medium text-sm bg-amber-50 px-2 py-1 rounded-full border border-amber-100">
              <Star className="w-3.5 h-3.5 fill-current" />
              <span>{lead.rating}</span>
            </div>
          )}
        </div>

        <h3 className="font-display font-bold text-lg text-slate-900 leading-tight mb-4">
          {lead.businessName}
        </h3>

        <div className="space-y-2.5">
          {lead.phone && (
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Phone className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="font-medium">{lead.phone}</span>
            </div>
          )}
          
          {lead.address && (
            <div className="flex items-start gap-2 text-sm text-slate-500">
              <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <span className="leading-snug line-clamp-2">{lead.address}</span>
            </div>
          )}
        </div>
      </div>
      
      <div className="mt-5 pt-4 border-t border-slate-100">
        <div className="text-xs font-medium text-accent uppercase tracking-wider flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
          No Website Detected
        </div>
      </div>
    </motion.div>
  );
}
