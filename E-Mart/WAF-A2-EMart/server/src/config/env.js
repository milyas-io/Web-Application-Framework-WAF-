// Load Environment Variables.
import 'dotenv/config';

// Export Environment Configuration.
export const env = process.env;

// Validate Required Environment Variables.
if (!env.JWT_SECRET || !env.MONGO_URI) {
  throw new Error('Copy server/.env.example to server/.env');
}