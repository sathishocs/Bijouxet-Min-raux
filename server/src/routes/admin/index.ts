import { Router } from 'express';
import { categories } from './categories.js';
import { dashboard } from './dashboard.js';
import { coupons, promotions } from './marketing.js';
import { orders } from './orders.js';
import { people } from './people.js';
import { products } from './products.js';
import { requireAdmin, sessionRouter } from './session.js';
import { uploads } from './uploads.js';

/** Back-office API, mounted at /api/admin. Everything except login requires an admin session cookie. */
export const admin = Router();

admin.use(sessionRouter); // /login, /logout, /me (guards itself)
admin.use(requireAdmin);
admin.use('/dashboard', dashboard);
admin.use('/products', products);
admin.use('/categories', categories);
admin.use('/orders', orders);
admin.use('/coupons', coupons);
admin.use('/promotions', promotions);
admin.use('/uploads', uploads);
admin.use('/', people); // customers, newsletter, messages, team
