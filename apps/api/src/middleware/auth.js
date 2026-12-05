import { hashToken } from '../lib/security.js';
import { prisma } from '../lib/prisma.js';

export const SESSION_COOKIE = 'coliseu_session';

export async function requireAuth(request, response, next) {
  try {
    const token = request.cookies?.[SESSION_COOKIE];
    if (!token) return response.status(401).json({ error: 'Autenticação necessária.' });

    const session = await prisma.userSession.findUnique({
      where: { tokenHash: hashToken(token) },
      include: { user: true }
    });
    if (!session || session.expiresAt <= new Date() || !session.user.active
      || !session.user.emailVerifiedAt) {
      if (session) await prisma.userSession.delete({ where: { id: session.id } });
      return response.status(401).json({ error: 'Sessão inválida ou expirada.' });
    }

    request.user = session.user;
    request.sessionId = session.id;
    return next();
  } catch (error) {
    return next(error);
  }
}

export function requireRole(...roles) {
  return (request, response, next) => {
    if (!request.user || !roles.includes(request.user.role)) {
      return response.status(403).json({ error: 'Você não tem permissão para esta ação.' });
    }
    return next();
  };
}
