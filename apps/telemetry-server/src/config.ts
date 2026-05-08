import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config({ path: '../../.env' });

dotenv.config();

const configSchema = z.object({
  TELEMETRY_UDP_HOST: z.string().default('0.0.0.0'),
  TELEMETRY_UDP_PORT: z.coerce.number().default(20777),
  SOCKET_PORT: z.coerce.number().default(3001),
  DEMO_MODE: z
    .string()
    .optional()
    .transform((value) => value === 'true'),
  SESSION_IDLE_TIMEOUT_MS: z.coerce.number().default(15000)
});

export const config = configSchema.parse(process.env);
