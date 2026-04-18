import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { aiRouter } from "./routers/ai";

export const appRouter = router({
  system: systemRouter,
  ai: aiRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Deployment procedures
  deployments: router({
    create: protectedProcedure
      .input(z.object({
        title: z.string(),
        description: z.string().optional(),
        location: z.string(),
        objective: z.string(),
        teamSize: z.number().int().positive(),
        resources: z.array(z.string()).optional(),
        risks: z.array(z.object({
          risk: z.string(),
          mitigation: z.string(),
        })).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return db.createDeployment(ctx.user.id, input);
      }),

    getById: protectedProcedure
      .input(z.object({ id: z.number().int() }))
      .query(async ({ input }) => {
        return db.getDeploymentById(input.id);
      }),

    listByCoordinator: protectedProcedure
      .query(async ({ ctx }) => {
        return db.getDeploymentsByCoordinator(ctx.user.id);
      }),

    updateStatus: protectedProcedure
      .input(z.object({
        id: z.number().int(),
        status: z.enum(["planning", "ready", "in_progress", "completed", "cancelled"]),
      }))
      .mutation(async ({ input }) => {
        return db.updateDeploymentStatus(input.id, input.status);
      }),
  }),

  // Role procedures
  roles: router({
    create: protectedProcedure
      .input(z.object({
        deploymentId: z.number().int(),
        name: z.string(),
        description: z.string().optional(),
        instructions: z.string(),
        isCritical: z.boolean().default(false),
        verificationQuestions: z.array(z.object({
          question: z.string(),
          expectedKeywords: z.array(z.string()).optional(),
        })).optional(),
      }))
      .mutation(async ({ input }) => {
        return db.createRole(input.deploymentId, {
          name: input.name,
          description: input.description,
          instructions: input.instructions,
          isCritical: input.isCritical,
          verificationQuestions: input.verificationQuestions,
        });
      }),

    getByDeployment: protectedProcedure
      .input(z.object({ deploymentId: z.number().int() }))
      .query(async ({ input }) => {
        return db.getRolesByDeployment(input.deploymentId);
      }),

    getById: protectedProcedure
      .input(z.object({ id: z.number().int() }))
      .query(async ({ input }) => {
        return db.getRoleById(input.id);
      }),
  }),

  // Volunteer procedures
  volunteers: router({
    assign: protectedProcedure
      .input(z.object({
        deploymentId: z.number().int(),
        roleId: z.number().int(),
        userId: z.number().int().optional(),
        name: z.string(),
        email: z.string().email().optional(),
        phone: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return db.assignVolunteer(input.deploymentId, input.roleId, {
          userId: input.userId,
          name: input.name,
          email: input.email,
          phone: input.phone,
        });
      }),

    getByDeployment: protectedProcedure
      .input(z.object({ deploymentId: z.number().int() }))
      .query(async ({ input }) => {
        return db.getVolunteersByDeployment(input.deploymentId);
      }),

    getById: protectedProcedure
      .input(z.object({ id: z.number().int() }))
      .query(async ({ input }) => {
        return db.getVolunteerById(input.id);
      }),

    updateVerificationStatus: protectedProcedure
      .input(z.object({
        id: z.number().int(),
        status: z.enum(["not_verified", "needs_attention", "verified"]),
        score: z.number().min(0).max(100),
      }))
      .mutation(async ({ input }) => {
        return db.updateVolunteerVerificationStatus(input.id, input.status, input.score);
      }),
  }),

  // Verification procedures
  verification: router({
    submit: protectedProcedure
      .input(z.object({
        volunteerId: z.number().int(),
        roleId: z.number().int(),
        deploymentId: z.number().int(),
        responses: z.array(z.object({
          question: z.string(),
          answer: z.string(),
          isCorrect: z.boolean(),
        })),
        score: z.number().min(0).max(100),
        status: z.enum(["not_verified", "needs_attention", "verified"]),
        feedback: z.string().optional(),
        attemptNumber: z.number().int().default(1),
      }))
      .mutation(async ({ input }) => {
        return db.createVerificationAttempt(input);
      }),

    getAttemptsByVolunteer: protectedProcedure
      .input(z.object({ volunteerId: z.number().int() }))
      .query(async ({ input }) => {
        return db.getVerificationAttemptsByVolunteer(input.volunteerId);
      }),
  }),

  // Chat procedures
  chat: router({
    saveMessage: protectedProcedure
      .input(z.object({
        content: z.string(),
        role: z.enum(["user", "assistant", "system"]),
        deploymentId: z.number().int().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return db.saveChatMessage(ctx.user.id, input.role, input.content, input.deploymentId);
      }),

    getHistory: protectedProcedure
      .input(z.object({ deploymentId: z.number().int() }))
      .query(async ({ input }) => {
        return db.getChatHistoryByDeployment(input.deploymentId);
      }),
  }),

  // Notification procedures
  notifications: router({
    getByUser: protectedProcedure
      .query(async ({ ctx }) => {
        return db.getNotificationsByUser(ctx.user.id);
      }),

    markAsRead: protectedProcedure
      .input(z.object({ id: z.number().int() }))
      .mutation(async ({ input }) => {
        return db.markNotificationAsRead(input.id);
      }),
  }),
});

export type AppRouter = typeof appRouter;
