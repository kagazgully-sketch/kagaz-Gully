import crypto from 'crypto';

/**
 * Constant-time string comparison to prevent timing attacks.
 */
function safeEqual(a, b) {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Protect sensitive routes (such as media upload/delete) with an API key.
 * Accepts `x-api-key` header or `Authorization: Bearer <key>`.
 */
export function requireApiKey(req, res, next) {
  const expectedKey = process.env.ADMIN_API_KEY;

  if (!expectedKey) {
    return res.status(503).json({
      success: false,
      message: 'Server security key is not configured.',
    });
  }

  const headerKey = req.get('x-api-key');
  const authHeader = req.get('authorization');
  const bearerKey = authHeader?.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : undefined;

  const providedKey = headerKey || bearerKey;

  if (!providedKey || !safeEqual(providedKey, expectedKey)) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized: invalid or missing API key.',
    });
  }

  return next();
}
