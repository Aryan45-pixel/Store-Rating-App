import jwt from 'jsonwebtoken';
import { User, USER_ROLES } from '../models/User.js';
import { Store } from '../models/Store.js';

export function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Unauthorized' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret');
    req.user = { id: payload.id, role: payload.role };
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
}

export function requireRoles(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    if (!roles.includes(req.user.role)) return res.status(403).json({ message: 'Forbidden' });
    next();
  };
}

export async function requireStoreOwnerOfParam(paramName = 'id') {
  return async (req, res, next) => {
    try {
      const storeId = req.params[paramName];
      const store = await Store.findById(storeId).select('owner');
      if (!store) return res.status(404).json({ message: 'Store not found' });
      if (!req.user || String(store.owner) !== String(req.user.id)) {
        return res.status(403).json({ message: 'Forbidden' });
      }
      next();
    } catch (e) {
      next(e);
    }
  };
}

export { USER_ROLES };


