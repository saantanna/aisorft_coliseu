import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { sendAccountEmail, isMailConfigured } from '../lib/mailer.js';
import { createOpaqueToken, hashPassword, hashToken, verifyPassword } from '../lib/security.js';
import { prisma } from '../lib/prisma.js';
import { panelRequest } from '../lib/panel.js';
import { requireAuth, SESSION_COOKIE } from '../middleware/auth.js';

const router = Router();
const DAY = 24 * 60 * 60 * 1000;
const SESSION_TTL = 30 * DAY;
const VERIFICATION_TTL = DAY;
const RESET_TTL = 60 * 60 * 1000;
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/api/auth'
};
const emailSchema = z.string().trim().email().max(254).transform((email) => email.toLowerCase());
const passwordSchema = z.string().min(12).max(128)
  .refine((password) => Buffer.byteLength(password, 'utf8') <= 128, 'A senha excede o limite permitido.');
const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: emailSchema,
  password: passwordSchema
});
const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(128)
});
const tokenSchema = z.object({ token: z.string().min(40).max(100) });
const resetSchema = tokenSchema.extend({ password: passwordSchema });
const forgotSchema = z.object({ email: emailSchema });

const limitAuth = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Muitas tentativas. Tente novamente mais tarde.' }
});
const limitRecovery = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Muitas solicitaÃ§Ãµes. Tente novamente mais tarde.' }
});

function parseBody(schema, request, response) {
  const result = schema.safeParse(request.body);
  if (!result.success) {
    response.status(400).json({
      error: 'Revise os dados informados.',
      details: result.error.issues.map(({ path, message }) => ({ field: path.join('.'), message }))
    });
    return null;
  }
  return result.data;
}

function ensureMailConfigured(response) {
  if (isMailConfigured()) return true;
  response.status(503).json({ error: 'O envio de e-mails nÃ£o estÃ¡ configurado. Contate o administrador.' });
  return false;
}

function accountUrl(token, action) {
  const baseUrl = process.env.WEB_ORIGIN || 'http://localhost:5173';
  return `${baseUrl}/?${action}=${encodeURIComponent(token)}`;
}

async function syncCustomerToPanel(user) {
  try {
    await panelRequest('/customers/sync', {
      method: 'POST',
      body: JSON.stringify({
        accountId: user.id,
        name: user.name,
        email: user.email,
        emailVerified: Boolean(user.emailVerifiedAt)
      })
    });
  } catch (error) {
    console.error('[painel] SincronizaÃ§Ã£o de cliente pendente:', error.message);
  }
}
async function createVerificationToken(transaction, user) {
  const token = createOpaqueToken();
  await transaction.emailVerificationToken.deleteMany({ where: { userId: user.id } });
  await transaction.emailVerificationToken.create({
    data: { userId: user.id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + VERIFICATION_TTL) }
  });
  await sendAccountEmail({
    to: user.email,
    name: user.name,
    subject: 'Confirme seu e-mail â€” Coliseu Airsoft',
    actionUrl: accountUrl(token, 'verify'),
    actionLabel: 'Confirmar endereÃ§o de e-mail',
    expiry: '24 horas'
  });
}

router.post('/register', limitAuth, async (request, response, next) => {
  const data = parseBody(registerSchema, request, response);
  if (!data || !ensureMailConfigured(response)) return;

  try {
    const passwordHash = await hashPassword(data.password);
    const user = await prisma.$transaction(async (transaction) => {
      const created = await transaction.user.create({
        data: { name: data.name, email: data.email, passwordHash, role: 'CUSTOMER' }
      });
      await createVerificationToken(transaction, created);
      return created;
    });
    await syncCustomerToPanel(user);
    return response.status(201).json({
      message: 'Cadastro criado. Confira seu e-mail para ativar a conta.',
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    if (error.code === 'P2002') return response.status(409).json({ error: 'Este e-mail jÃ¡ estÃ¡ cadastrado.' });
    return next(error);
  }
});

router.post('/login', limitAuth, async (request, response, next) => {
  const data = parseBody(loginSchema, request, response);
  if (!data) return;

  try {
    const user = await prisma.user.findUnique({ where: { email: data.email } });
    const passwordMatches = user
      ? await verifyPassword(data.password, user.passwordHash)
      : await verifyPassword(data.password, 'scrypt$32768$8$1$00000000000000000000000000000000$00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000');
    if (!user || !passwordMatches || !user.active) {
      return response.status(401).json({ error: 'E-mail ou senha invÃ¡lidos.' });
    }
    if (!user.emailVerifiedAt) {
      return response.status(403).json({ error: 'Confirme seu e-mail antes de entrar.' });
    }

    await syncCustomerToPanel(user);
    const token = createOpaqueToken();
    await prisma.userSession.create({
      data: { userId: user.id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + SESSION_TTL) }
    });
    response.cookie(SESSION_COOKIE, token, { ...cookieOptions, maxAge: SESSION_TTL });
    return response.json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    return next(error);
  }
});

router.post('/logout', async (request, response, next) => {
  try {
    const token = request.cookies?.[SESSION_COOKIE];
    if (token) await prisma.userSession.deleteMany({ where: { tokenHash: hashToken(token) } });
    response.clearCookie(SESSION_COOKIE, cookieOptions);
    return response.status(204).end();
  } catch (error) {
    return next(error);
  }
});

router.get('/me', requireAuth, (request, response) => {
  response.json({
    user: {
      id: request.user.id,
      name: request.user.name,
      email: request.user.email,
      role: request.user.role,
      emailVerifiedAt: request.user.emailVerifiedAt
    }
  });
});

router.post('/verify-email', limitRecovery, async (request, response, next) => {
  const data = parseBody(tokenSchema, request, response);
  if (!data) return;

  try {
    const tokenHash = hashToken(data.token);
    const record = await prisma.emailVerificationToken.findUnique({ where: { tokenHash } });
    if (!record || record.expiresAt <= new Date()) {
      return response.status(400).json({ error: 'Link invÃ¡lido ou expirado. Solicite um novo e-mail.' });
    }
    await prisma.$transaction(async (transaction) => {
      const claimed = await transaction.emailVerificationToken.deleteMany({
        where: { id: record.id, expiresAt: { gt: new Date() } }
      });
      if (claimed.count !== 1) {
        const error = new Error('Link invÃ¡lido ou expirado. Solicite um novo e-mail.');
        error.status = 400;
        throw error;
      }
      await transaction.user.update({ where: { id: record.userId }, data: { emailVerifiedAt: new Date() } });
      await transaction.emailVerificationToken.deleteMany({ where: { userId: record.userId } });
    });
    const verifiedUser = await prisma.user.findUnique({ where: { id: record.userId } });
    if (verifiedUser) await syncCustomerToPanel(verifiedUser);
    return response.json({ message: 'E-mail confirmado. VocÃª jÃ¡ pode entrar na sua conta.' });
  } catch (error) {
    return next(error);
  }
});

router.post('/verification/resend', limitRecovery, async (request, response, next) => {
  const data = parseBody(forgotSchema, request, response);
  if (!data || !ensureMailConfigured(response)) return;
  try {
    const user = await prisma.user.findUnique({ where: { email: data.email } });
    if (user && user.active && !user.emailVerifiedAt) {
      await prisma.$transaction((transaction) => createVerificationToken(transaction, user));
    }
    return response.status(202).json({ message: 'Se a conta precisar de confirmaÃ§Ã£o, enviaremos um novo link.' });
  } catch (error) {
    return next(error);
  }
});

router.post('/password/forgot', limitRecovery, async (request, response, next) => {
  const data = parseBody(forgotSchema, request, response);
  if (!data || !ensureMailConfigured(response)) return;

  try {
    const user = await prisma.user.findUnique({ where: { email: data.email } });
    if (!user || !user.active || !user.emailVerifiedAt) {
      return response.status(202).json({ message: 'Se a conta estiver ativa, vocÃª receberÃ¡ instruÃ§Ãµes por e-mail.' });
    }

    const token = createOpaqueToken();
    await prisma.$transaction(async (transaction) => {
      await transaction.passwordResetToken.deleteMany({ where: { userId: user.id } });
      await transaction.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash: hashToken(token),
          expiresAt: new Date(Date.now() + RESET_TTL)
        }
      });
      await sendAccountEmail({
        to: user.email,
        name: user.name,
        subject: 'Redefina sua senha â€” Coliseu Airsoft',
        actionUrl: accountUrl(token, 'reset'),
        actionLabel: 'Criar nova senha',
        expiry: '1 hora'
      });
    });
    return response.status(202).json({ message: 'Se a conta estiver ativa, vocÃª receberÃ¡ instruÃ§Ãµes por e-mail.' });
  } catch (error) {
    return next(error);
  }
});

router.post('/password/reset', limitRecovery, async (request, response, next) => {
  const data = parseBody(resetSchema, request, response);
  if (!data) return;

  try {
    const tokenHash = hashToken(data.token);
    const record = await prisma.passwordResetToken.findUnique({ where: { tokenHash } });
    if (!record || record.expiresAt <= new Date()) {
      return response.status(400).json({ error: 'Link invÃ¡lido ou expirado. Solicite uma nova redefiniÃ§Ã£o.' });
    }
    const passwordHash = await hashPassword(data.password);
    await prisma.$transaction(async (transaction) => {
      const claimed = await transaction.passwordResetToken.deleteMany({
        where: { id: record.id, expiresAt: { gt: new Date() } }
      });
      if (claimed.count !== 1) {
        const error = new Error('Link invÃ¡lido ou expirado. Solicite uma nova redefiniÃ§Ã£o.');
        error.status = 400;
        throw error;
      }
      await transaction.user.update({ where: { id: record.userId }, data: { passwordHash } });
      await transaction.userSession.deleteMany({ where: { userId: record.userId } });
      await transaction.passwordResetToken.deleteMany({ where: { userId: record.userId } });
    });
    return response.json({ message: 'Senha atualizada. Entre com sua nova senha.' });
  } catch (error) {
    return next(error);
  }
});

export default router;
