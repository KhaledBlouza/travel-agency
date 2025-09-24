// packages/config/schemas/search.js
import { z } from 'zod';

export const hotelSearchSchema = z.object({
  destination: z.string().optional(),
  checkin: z.string().refine((date) => !isNaN(Date.parse(date)), 'Date invalide').optional(),
  checkout: z.string().refine((date) => !isNaN(Date.parse(date)), 'Date invalide').optional(),
  guests: z.coerce.number().min(1).max(10).optional(),
  page: z.coerce.number().min(1).optional(),
  limit: z.coerce.number().min(1).max(100).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  stars: z.union([z.coerce.number(), z.array(z.coerce.number())]).optional(),
  amenities: z.union([z.string(), z.array(z.string())]).optional()
});

export const carSearchSchema = z.object({
  pickup: z.string().optional(),
  dropoff: z.string().optional(),
  pickupDate: z.string().refine((date) => !isNaN(Date.parse(date)), 'Date invalide').optional(),
  dropoffDate: z.string().refine((date) => !isNaN(Date.parse(date)), 'Date invalide').optional(),
  page: z.coerce.number().min(1).optional(),
  limit: z.coerce.number().min(1).max(100).optional(),
  category: z.enum(['Economy', 'Compact', 'Mid-size', 'Full-size', 'SUV', 'Luxury', 'Van']).optional(),
  transmission: z.enum(['Manual', 'Automatic']).optional(),
  fuel: z.enum(['Petrol', 'Diesel', 'Hybrid', 'Electric']).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional()
});

export const flightSearchSchema = z.object({
  from: z.string().min(3).max(3, 'Code aéroport invalide'),
  to: z.string().min(3).max(3, 'Code aéroport invalide'),
  departure: z.string().refine((date) => !isNaN(Date.parse(date)), 'Date invalide'),
  returnDate: z.string().refine((date) => !isNaN(Date.parse(date)), 'Date invalide').optional(),
  classCode: z.enum(['Y', 'J']).optional(),
  passengers: z.coerce.number().min(1).max(9).optional(),
  page: z.coerce.number().min(1).optional(),
  limit: z.coerce.number().min(1).max(100).optional()
});

export const packageSearchSchema = z.object({
  destination: z.string().optional(),
  startDate: z.string().refine((date) => !isNaN(Date.parse(date)), 'Date invalide').optional(),
  endDate: z.string().refine((date) => !isNaN(Date.parse(date)), 'Date invalide').optional(),
  type: z.enum(['hotel', 'car', 'flight']).optional(),
  page: z.coerce.number().min(1).optional(),
  limit: z.coerce.number().min(1).max(100).optional()
});