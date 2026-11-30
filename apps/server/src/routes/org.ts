import type { FastifyPluginAsync } from 'fastify';
import { PLANS, type Plan } from '@throttlebox/shared';
import { z } from 'zod';
import { getOrgRateLimitStatus } from '../ratelimit/limiter.js';
import { getOrgPlan, updateOrgPlan } from '../ratelimit/tier.js';

const updatePlanSchema = z.object({
  plan: z.enum(PLANS),
});

export const orgRoutes: FastifyPluginAsync = async (fastify) => {
  // GET /api/org/plan
  fastify.get('/org/plan', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const auth = request.auth;
    if (!auth?.orgId) {
      return reply.code(403).send({ error: 'forbidden', message: 'No organization membership' });
    }

    const planConfig = await getOrgPlan(auth.orgId);
    return reply.send({ plan: planConfig });
  });

  // GET /api/org/quota — live sliding-window usage and remaining capacity
  fastify.get('/org/quota', { preHandler: [fastify.requireAuth] }, async (request, reply) => {
    const auth = request.auth;
    if (!auth?.orgId) {
      return reply.code(403).send({ error: 'forbidden', message: 'No organization membership' });
    }

    const planConfig = await getOrgPlan(auth.orgId);
    const effectiveLimit = Math.floor(planConfig.requestsPerWindow * planConfig.burstAllowance);
    const status = await getOrgRateLimitStatus(
      auth.orgId,
      effectiveLimit,
      planConfig.windowSeconds,
    );

    return reply.send({
      plan: planConfig.id,
      used: status.used,
      limit: status.limit,
      remaining: status.remaining,
      windowSeconds: planConfig.windowSeconds,
      resetAt: status.resetAt,
    });
  });

  // PATCH /api/org/plan
  fastify.patch(
    '/org/plan',
    {
      preHandler: [fastify.requireAuth, fastify.requirePermission('org:update_plan')],
    },
    async (request, reply) => {
      const auth = request.auth;
      if (!auth?.orgId) {
        return reply.code(403).send({ error: 'forbidden', message: 'No organization membership' });
      }

      const parsed = updatePlanSchema.safeParse(request.body);
      if (!parsed.success) {
        return reply.code(400).send({
          error: 'validation_error',
          message: parsed.error.issues[0]?.message ?? 'Invalid plan',
        });
      }

      const updated = await updateOrgPlan(auth.orgId, parsed.data.plan as Plan);
      return reply.send({ ok: true, plan: updated });
    },
  );
};
