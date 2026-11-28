import dotenv from 'dotenv';
import { createApiApp } from '../server/app';

dotenv.config({ path: '.env.local' });
dotenv.config();

const app = createApiApp();

export default app;
