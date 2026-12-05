export async function panelRequest(path, options = {}) {
  const baseUrl = process.env.ADMIN_API_URL?.replace(/\/+$/, '');
  const apiKey = process.env.ADMIN_API_KEY;

  if (!baseUrl || !apiKey) {
    const error = new Error('Integração com o painel não configurada.');
    error.status = 503;
    throw error;
  }

  let upstream;

  try {
    upstream = await fetch(`${baseUrl}/api/store${path}`, {
      ...options,
      headers: {
        'x-api-key': apiKey,
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers
      },
      signal: AbortSignal.timeout(10000)
    });
  } catch {
    const error = new Error('Não foi possível conectar ao painel administrativo.');
    error.status = 502;
    throw error;
  }

  const data = await upstream.json().catch(() => null);

  if (!upstream.ok) {
    const error = new Error(
      upstream.status >= 500
        ? 'O painel administrativo apresentou uma falha.'
        : data?.error || 'Não foi possível concluir a solicitação.'
    );
    error.status = upstream.status >= 500 ? 502 : upstream.status;
    throw error;
  }

  return data;
}