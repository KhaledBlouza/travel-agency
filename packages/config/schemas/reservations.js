// packages/config/schemas/reservations.js
import { z } from 'zod';

export const createHoldSchema = z.object({
  productType: z.enum(['hotel', 'car', 'flight', 'package']),
  productId: z.string().min(1, 'ID produit requis'),
  itemId: z.string().optional(),
  dates: z.object({
    start: z.string().refine((date) => !isNaN(Date.parse(date)), 'Date invalide'),
    end: z.string().refine((date) => !isNaN(Date.parse(date)), 'Date invalide')
  }),
  details: z.object({
    guests: z.number().optional(),
    classCode: z.string().optional(),
    travelers: z.number().optional(),
    passengers: z.number().optional()
  }).optional(),
  clientId: z.string().optional() // For agents booking for clients
});

export const createReservationSchema = z.object({
  holdKey: z.string().min(1, 'Clé de réservation requise'),
  travelers: z.array(z.object({
    firstName: z.string().min(1, 'Prénom requis'),
    lastName: z.string().min(1, 'Nom requis'),
    email: z.string().email('Email invalide').optional(),
    phone: z.string().optional(),
    dateOfBirth: z.string().optional(),
    passportNumber: z.string().optional(),
    nationality: z.string().optional()
  })).min(1, 'Au moins un voyageur requis'),
  specialRequests: z.string().optional(),
  contactPhone: z.string().optional()
});

export const reservationQuerySchema = z.object({
  status: z.enum(['pending_payment', 'confirmed', 'cancelled', 'completed', 'no_show']).optional(),
  productType: z.enum(['hotel', 'car', 'flight', 'package']).optional(),
  page: z.coerce.number().min(1).optional(),
  limit: z.coerce.number().min(1).max(100).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional()
});

export const processPaymentSchema = z.object({
  reservationId: z.string().min(1, 'ID réservation requis'),
  amount: z.number().min(0.01, 'Montant invalide'),
  currency: z.string().default('TND'),
  method: z.enum(['credit_card', 'bank_transfer', 'cash']).default('credit_card')
});

export const addFavoriteSchema = z.object({
  productType: z.enum(['hotel', 'car', 'flight', 'package']),
  productId: z.string().min(1, 'ID produit requis'),
  itemId: z.string().optional(),
  notes: z.string().optional()
});
