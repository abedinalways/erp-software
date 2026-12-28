import { z } from 'zod';

const envSchema = z
  .object({
    NODE_ENV: z
      .enum(['development', 'test', 'production'])
      .default('development'),
    API_PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    CORS_ORIGIN: z
      .string()
      .default('http://localhost:3000,http://localhost'),
    DATABASE_URL: z
      .string()
      .default(
        'postgresql://expotrims:expotrims@localhost:5432/expotrims_erp?schema=public',
      ),
    REDIS_URL: z.string().default('redis://localhost:6379/0'),
    ANALYTICS_SERVICE_URL: z
      .string()
      .url()
      .default('http://localhost:8000/api/analytics'),
    JWT_ACCESS_SECRET: z.string().optional(),
    JWT_REFRESH_SECRET: z.string().optional(),
    INTERNAL_SERVICE_KEY: z.string().optional(),
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV === 'production') {
      if (!env.JWT_ACCESS_SECRET || env.JWT_ACCESS_SECRET.length < 32) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['JWT_ACCESS_SECRET'],
          message:
            'JWT_ACCESS_SECRET must be set and at least 32 characters in production.',
        });
      }
      if (!env.JWT_REFRESH_SECRET || env.JWT_REFRESH_SECRET.length < 32) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['JWT_REFRESH_SECRET'],
          message:
            'JWT_REFRESH_SECRET must be set and at least 32 characters in production.',
        });
      }
      if (!env.INTERNAL_SERVICE_KEY || env.INTERNAL_SERVICE_KEY.length < 16) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['INTERNAL_SERVICE_KEY'],
          message:
            'INTERNAL_SERVICE_KEY must be set and at least 16 characters in production.',
        });
      }
    }
  });

export type ValidatedEnv = z.infer<typeof envSchema>;

export function validateEnv(config: Record<string, unknown>): ValidatedEnv {
  const parsed = envSchema.safeParse(config);
  if (!parsed.success) {
    const formatted = parsed.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Environment validation failed: ${formatted}`);
  }
  return parsed.data;
}
