// packages/config/schemas/auth.js
import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string()
    .min(8, 'Le mot de passe doit contenir au moins 8 caractères')
    .regex(/[A-Z]/, 'Le mot de passe doit contenir au moins une majuscule')
    .regex(/[a-z]/, 'Le mot de passe doit contenir au moins une minuscule')
    .regex(/[0-9]/, 'Le mot de passe doit contenir au moins un chiffre')
    .regex(/[^A-Za-z0-9]/, 'Le mot de passe doit contenir au moins un caractère spécial'),
  role: z.enum(['client', 'agent', 'admin', 'supplier_hotel', 'supplier_rental', 'supplier_airline']).optional(),
  profile: z.object({
    firstName: z.string().min(1, 'Prénom requis').optional(),
    lastName: z.string().min(1, 'Nom requis').optional(),
    phone: z.string().optional(),
    companyName: z.string().optional(),
    contactPerson: z.string().optional()
  }).optional()
});

export const loginSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(1, 'Mot de passe requis')
});

export const updateProfileSchema = z.object({
  profile: z.object({
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    phone: z.string().optional(),
    preferences: z.object({
      currency: z.string().optional(),
      language: z.string().optional(),
      notifications: z.boolean().optional()
    }).optional()
  }).optional()
});
