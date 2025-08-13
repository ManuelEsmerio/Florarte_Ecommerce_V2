
// A simple in-memory rate limiter for Next.js API routes.
// For production, consider using a more robust solution like `rate-limiter-flexible` with a Redis store.

interface RateLimitConfig {
  windowMs: number;
  max: number;
  message: string;
}

const rateLimitConfig: Record<string, RateLimitConfig> = {
  login: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10,
    message: 'Demasiados intentos de inicio de sesión. Por favor, inténtalo de nuevo en 15 minutos.',
  },
  password_reset: {
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 5,
    message: 'Demasiadas solicitudes de restablecimiento de contraseña. Por favor, inténtalo de nuevo en una hora.',
  },
  checkout: {
    windowMs: 10 * 60 * 1000, // 10 minutes
    max: 20,
    message: 'Demasiados intentos de pago. Por favor, inténtalo de nuevo más tarde.',
  },
  default: {
    windowMs: 1 * 60 * 1000, // 1 minute
    max: 100,
    message: 'Demasiadas solicitudes. Por favor, espera un momento.',
  },
};

const requests = new Map<string, { count: number; expires: number }>();

export const applyRateLimit = async (
  ip: string,
  routeKey: keyof typeof rateLimitConfig | 'default' = 'default'
): Promise<{ limited: boolean; message: string }> => {
  const config = rateLimitConfig[routeKey] || rateLimitConfig.default;
  const now = Date.now();
  const key = `${ip}:${routeKey}`;

  // Clear expired entries
  requests.forEach((value, k) => {
    if (value.expires < now) {
      requests.delete(k);
    }
  });

  const currentRequest = requests.get(key);

  if (currentRequest) {
    if (currentRequest.count >= config.max) {
      return { limited: true, message: config.message };
    }
    currentRequest.count++;
  } else {
    requests.set(key, {
      count: 1,
      expires: now + config.windowMs,
    });
  }

  return { limited: false, message: '' };
};
