import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { panelRequest } from '../lib/panel.js';

const router = Router();

const limitOrders = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Muitas tentativas de pedido. Tente novamente mais tarde.' }
});

const orderSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  tel: z.string().trim().max(30).optional().default(''),
  pay: z.enum(['Pix', 'Cartão', 'Boleto']),
  items: z.array(z.object({
    pid: z.string().min(1).max(100),
    qty: z.number().int().min(1).max(999)
  })).min(1).max(20)
});



router.get('/products', async (_request, response, next) => {
  try {
    return response.json(await panelRequest('/products'));
  } catch (error) {
    return next(error);
  }
});

router.get('/settings', async (_request, response, next) => {
  try {
    return response.json(await panelRequest('/settings'));
  } catch (error) {
    return next(error);
  }
});

router.post('/orders', limitOrders, async (request, response, next) => {
  const parsed = orderSchema.safeParse(request.body);

  if (!parsed.success) {
    return response.status(400).json({
      error: 'Revise os dados do pedido.',
      details: parsed.error.issues.map(({ path, message }) => ({
        field: path.join('.'),
        message
      }))
    });
  }

  try {
    const result = await panelRequest('/orders', {
      method: 'POST',
      body: JSON.stringify(parsed.data)
    });

    return response.status(201).json(result);
  } catch (error) {
    return next(error);
  }
});

export default router;
