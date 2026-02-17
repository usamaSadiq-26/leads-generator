
import { z } from 'zod';
import { leads, searchSchema } from './schema';

export const api = {
  leads: {
    search: {
      method: 'POST' as const,
      path: '/api/leads/search' as const,
      input: searchSchema,
      responses: {
        200: z.array(z.custom<typeof leads.$inferSelect>()),
        400: z.object({ message: z.string() }),
        500: z.object({ message: z.string() }),
      },
    },
    export: {
      method: 'GET' as const,
      path: '/api/leads/export' as const, // Will accept query params
      responses: {
        200: z.any(), // Blob/File
      },
    },
  },
};
