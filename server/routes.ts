
import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { searchSchema } from "@shared/schema";
import { getJson } from "serpapi";
import xlsx from "node-xlsx";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.post("/api/leads/search", async (req, res) => {
    try {
      const { niche, city, apiKey } = searchSchema.parse(req.body);
      
      // Use provided key or fallback to environment variable
      const SERP_API_KEY = apiKey || process.env.SERP_API_KEY;

      if (!SERP_API_KEY) {
        return res.status(400).json({ 
          message: "API Key is required. Please provide it in the form or set SERP_API_KEY env var." 
        });
      }

      console.log(`Searching for: ${niche} in ${city}`);

      // Search Google Maps via SerpApi
      const params = {
        engine: "google_maps",
        q: `${niche} in ${city}`,
        type: "search",
        api_key: SERP_API_KEY,
        limit: 20 // Adjust limit as needed
      };

      // Helper to wrap getJson in Promise
      const searchGoogleMaps = (params: any) => new Promise<any>((resolve, reject) => {
        getJson(params, (json) => {
          if (json.error) return reject(json.error);
          resolve(json);
        });
      });

      const results = await searchGoogleMaps(params);
      const places = results.local_results || [];
      
      const leads = [];

      for (const place of places) {
        // Filter: Must have NO website
        if (!place.website) {
          const lead = {
            businessName: place.title,
            phone: place.phone,
            address: place.address,
            rating: place.rating?.toString() || "N/A",
            niche,
            city
          };
          
          // Store in DB (optional, but good for history)
          // await storage.createLead(lead); 
          leads.push(lead);
        }
      }

      res.json(leads);

    } catch (error: any) {
      console.error("Search error:", error);
      res.status(500).json({ message: error.message || "Failed to fetch leads" });
    }
  });

  app.post("/api/leads/export", async (req, res) => {
    try {
      const leads = req.body; // Expecting array of leads
      
      if (!Array.isArray(leads) || leads.length === 0) {
        return res.status(400).json({ message: "No data to export" });
      }

      const data = [
        ["Business Name", "Phone", "Address", "Rating", "Niche", "City"], // Header
        ...leads.map((l: any) => [
          l.businessName,
          l.phone || "N/A",
          l.address || "N/A",
          l.rating,
          l.niche,
          l.city
        ])
      ];

      const buffer = xlsx.build([{ name: "Leads", data }]);

      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.setHeader("Content-Disposition", "attachment; filename=leads.xlsx");
      res.send(buffer);

    } catch (error: any) {
      console.error("Export error:", error);
      res.status(500).json({ message: "Failed to generate Excel file" });
    }
  });

  return httpServer;
}
