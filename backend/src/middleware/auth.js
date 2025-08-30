import jwt from 'jsonwebtoken';
import createError from 'http-errors';

// Get JWT secret with fallback
const getJWTSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    console.error('❌ JWT_SECRET not found in environment variables!');
    console.error('Using fallback secret - THIS IS UNSAFE FOR PRODUCTION!');
    return 'unsafe_fallback_secret_please_set_jwt_secret_in_env';
  }
  return secret;
};

export const requireAuth = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw createError(401, 'Access token required');
    }

    const token = authHeader.substring(7); // Remove 'Bearer '

    if (!token) {
      throw createError(401, 'Access token required');
    }

    const secret = getJWTSecret();
    console.log('🔑 Verifying JWT with secret length:', secret.length);

    const decoded = jwt.verify(token, secret);
    req.user = decoded;

    console.log('✅ Token verified for user:', decoded.email, 'Role:', decoded.role);
    next();
  } catch (e) {
    console.error('❌ Auth middleware error:', e.message);

    if (e.name === 'JsonWebTokenError') {
      return next(createError(401, 'Invalid token'));
    }
    if (e.name === 'TokenExpiredError') {
      return next(createError(401, 'Token expired'));
    }

    next(e);
  }
};

export const requireAdmin = (req, res, next) => {
  console.log('🔒 Checking admin role for user:', req.user?.email, 'Role:', req.user?.role);

  if (req.user?.role !== 'admin') {
    console.log('❌ Access denied - not admin');
    return next(createError(403, 'Admin access required'));
  }

  console.log('✅ Admin access granted');
  next();
};
