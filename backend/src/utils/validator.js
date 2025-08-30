import { z } from 'zod';

export const schemas = {
  register: z.object({
    name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(8)
  }),
  login: z.object({
    email: z.string().email(),
    password: z.string().min(8)
  }),
  menuItem: z.object({
    name: z.string().min(2),
    description: z.string().default(''),
    price: z.number().min(0),
    category: z.string(),
    imageUrl: z.string().url().optional(),
    available: z.boolean().default(true)
  }),
  order: z.object({
    items: z.array(z.object({
      itemId: z.string().min(1),
      qty: z.number().int().min(1)
    })).min(1),
    notes: z.string().optional().default(''),
    contact: z.object({
      name: z.string().min(2),
      phone: z.string().min(8),
      address: z.string().min(1)
    }),
    paymentMethod: z.enum(['cod', 'stripe', 'room_charge']).default('room_charge')
  })
};
