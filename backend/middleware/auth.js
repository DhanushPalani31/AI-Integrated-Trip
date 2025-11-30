/**
 * Authentication Middleware
 * Note: This is a basic implementation. In production, use proper JWT authentication.
 * For now, we're using guest mode for simplicity.
 */

export const authenticate = (req, res, next) => {
  // For now, allow all requests (guest mode)
  // In production, verify JWT token here
  
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (token) {
    try {
      // TODO: Verify JWT token
      // const decoded = jwt.verify(token, process.env.JWT_SECRET);
      // req.user = decoded;
      req.user = { id: 'guest', role: 'user' };
    } catch (error) {
      return res.status(401).json({ error: 'Invalid token' });
    }
  } else {
    // Guest user
    req.user = { id: 'guest', role: 'guest' };
  }
  
  next();
};

export const requireAuth = (req, res, next) => {
  if (!req.user || req.user.id === 'guest') {
    return res.status(401).json({ error: 'Authentication required' });
  }
  next();
};

export const optionalAuth = (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (token) {
    try {
      // TODO: Verify JWT token
      req.user = { id: 'guest', role: 'user' };
    } catch (error) {
      // Invalid token, continue as guest
      req.user = { id: 'guest', role: 'guest' };
    }
  } else {
    req.user = { id: 'guest', role: 'guest' };
  }
  
  next();
};

export default { authenticate, requireAuth, optionalAuth };