// packages/config/schemas/admin.js
import { z } from 'zod';

export const userQuerySchema = z.object({
  role: z.enum(['client', 'agent', 'admin', 'supplier_hotel', 'supplier_rental', 'supplier_airline']).optional(),
  status: z.enum(['pending', 'active', 'suspended', 'banned']).optional(),
  page: z.coerce.number().min(1).optional(),
  limit: z.coerce.number().min(1).max(100).optional(),
  search: z.string().optional()
});

export const auditLogQuerySchema = z.object({
  action: z.enum(['CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'APPROVE', 'REJECT', 'PAYMENT', 'CANCEL']).optional(),
  resource: z.string().optional(),
  userId: z.string().optional(),
  page: z.coerce.number().min(1).optional(),
  limit: z.coerce.number().min(1).max(100).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional()
});

export const createPackageSchema = z.object({
  name: z.string().min(1, 'Nom requis'),
  description: z.string().optional(),
  destination: z.string().optional(),
  products: z.array(z.object({
    type: z.enum(['hotel', 'car', 'flight']),
    productId: z.string(),
    itemId: z.string().optional(),
    nights: z.number().optional(),
    days: z.number().optional(),
    classCode: z.string().optional()
  })).min(1, 'Au moins un produit requis'),
  pricing: z.object({
    basePrice: z.number().min(0, 'Prix de base requis'),
    discount: z.number().min(0).max(100, 'Remise invalide'),
    finalPrice: z.number().min(0, 'Prix final requis'),
    currency: z.string().default('TND')
  }),
  validFrom: z.string().refine((date) => !isNaN(Date.parse(date)), 'Date invalide'),
  validUntil: z.string().refine((date) => !isNaN(Date.parse(date)), 'Date invalide'),
  maxCapacity: z.number().optional(),
  photos: z.array(z.string()).optional()
});

export const updatePackageSchema = createPackageSchema.partial();

export const createComplaintSchema = z.object({
  reservationId: z.string().optional(),
  category: z.enum(['service_quality', 'billing', 'cancellation', 'booking_issue', 'product_issue', 'other']),
  subject: z.string().min(1, 'Sujet requis'),
  description: z.string().min(10, 'Description trop courte'),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium')
});

export const updateComplaintSchema = z.object({
  status: z.enum(['open', 'in_progress', 'waiting_client', 'resolved', 'closed']).optional(),
  assignedAgent: z.string().optional(),
  message: z.object({
    content: z.string().min(1, 'Message requis'),
    attachments: z.array(z.object({
      filename: z.string(),
      url: z.string(),
      size: z.number()
    })).optional()
  }).optional(),
  resolution: z.object({
    resolution: z.string(),
    compensation: z.object({
      type: z.string(),
      amount: z.number()
    }).optional()
  }).optional()
});

export const complaintQuerySchema = z.object({
  status: z.enum(['open', 'in_progress', 'waiting_client', 'resolved', 'closed']).optional(),
  category: z.enum(['service_quality', 'billing', 'cancellation', 'booking_issue', 'product_issue', 'other']).optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
  assignedAgent: z.string().optional(),
  page: z.coerce.number().min(1).optional(),
  limit: z.coerce.number().min(1).max(100).optional()
});

export const createListingSchema = z.object({
  // Hotel listing
  name: z.string().min(1, 'Nom requis'),
  description: z.string().optional(),
  address: z.object({
    street: z.string().optional(),
    city: z.string().min(1, 'Ville requise'),
    country: z.string().default('Tunisia'),
    postalCode: z.string().optional(),
    coordinates: z.object({
      lat: z.number().optional(),
      lng: z.number().optional()
    }).optional()
  }),
  // Hotel specific
  stars: z.number().min(1).max(5).optional(),
  amenities: z.array(z.string()).optional(),
  photos: z.array(z.string()).optional(),
  roomTypes: z.array(z.object({
    name: z.string().min(1, 'Nom du type de chambre requis'),
    description: z.string().optional(),
    maxOccupancy: z.number().min(1, 'Capacité requise'),
    amenities: z.array(z.string()).optional(),
    basePrice: z.number().min(0, 'Prix de base requis'),
    size: z.string().optional()
  })).optional(),
  // Car rental specific
  carTypes: z.array(z.object({
    category: z.enum(['Economy', 'Compact', 'Mid-size', 'Full-size', 'SUV', 'Luxury', 'Van']),
    brand: z.string().min(1, 'Marque requise'),
    model: z.string().min(1, 'Modèle requis'),
    year: z.number().optional(),
    transmission: z.enum(['Manual', 'Automatic']).optional(),
    fuel: z.enum(['Petrol', 'Diesel', 'Hybrid', 'Electric']).optional(),
    seats: z.number().min(2).max(9).optional(),
    doors: z.number().optional(),
    features: z.array(z.string()).optional(),
    basePrice: z.number().min(0, 'Prix de base requis')
  })).optional(),
  // Airline specific
  code: z.string().optional(),
  logo: z.string().optional(),
  flights: z.array(z.object({
    flightNumber: z.string().min(1, 'Numéro de vol requis'),
    route: z.object({
      from: z.string().min(3).max(3, 'Code aéroport invalide'),
      to: z.string().min(3).max(3, 'Code aéroport invalide')
    }),
    schedule: z.object({
      departure: z.string().min(1, 'Heure de départ requise'),
      arrival: z.string().min(1, 'Heure d\'arrivée requise'),
      duration: z.string().optional()
    }),
    aircraft: z.object({
      type: z.string().optional(),
      capacity: z.object({
        Y: z.number().min(0, 'Capacité économique requise'),
        J: z.number().min(0, 'Capacité business requise')
      })
    }),
    operatingDays: z.array(z.number().min(0).max(6))
  })).optional(),
  policies: z.object({
    checkIn: z.string().optional(),
    checkOut: z.string().optional(),
    cancellation: z.string().optional(),
    minAge: z.number().optional(),
    deposit: z.number().optional(),
    baggage: z.object({
      cabin: z.string().optional(),
      checked: z.string().optional()
    }).optional()
  }).optional()
});
export const updateListingSchema = createListingSchema.partial();

export const supplierQuerySchema = z.object({
  status: z.enum(['active', 'inactive']).optional(),
  page: z.coerce.number().min(1).optional(),
  limit: z.coerce.number().min(1).max(100).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional()
});

export const bulkInventoryUpdateSchema = z.object({
  updates: z.array(z.object({
    itemId: z.string().min(1, 'ID item requis'), // roomTypeId, carTypeId, flightId
    date: z.string().refine((date) => !isNaN(Date.parse(date)), 'Date invalide').optional(),
    dateRange: z.object({
      start: z.string().refine((date) => !isNaN(Date.parse(date)), 'Date invalide'),
      end: z.string().refine((date) => !isNaN(Date.parse(date)), 'Date invalide')
    }).optional(),
    classCode: z.string().optional(), // For flights
    available: z.number().min(0, 'Disponibilité invalide').optional(),
    price: z.number().min(0, 'Prix invalide').optional(),
    restrictions: z.object({
      minStay: z.number().optional(),
      maxStay: z.number().optional(),
      closedToArrival: z.boolean().optional(),
      closedToDeparture: z.boolean().optional()
    }).optional(),
    reason: z.string().optional() // For maintenance, etc.
  })).min(1, 'Au moins une mise à jour requise')
});