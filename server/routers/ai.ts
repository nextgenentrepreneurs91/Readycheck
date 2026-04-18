import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import * as aiService from "../ai";
import * as db from "../db";

export const aiRouter = router({
  // Chat endpoint for deployment planning conversation
  chat: protectedProcedure
    .input(z.object({
      deploymentId: z.number().int().optional(),
      message: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        // Get conversation history if deployment exists
        let conversationHistory: Array<{ role: string; content: string }> = [];
        if (input.deploymentId) {
          const messages = await db.getChatHistoryByDeployment(input.deploymentId);
          conversationHistory = messages.map((m) => ({
            role: m.role,
            content: m.content,
          }));
        }

        // Generate AI response
        const response = await aiService.generateChatResponse(
          conversationHistory,
          input.message
        );

        // Save user message
        await db.saveChatMessage(
          ctx.user.id,
          "user",
          input.message,
          input.deploymentId
        );

        // Save AI response
        const responseText = typeof response === "string" ? response : JSON.stringify(response);
        await db.saveChatMessage(
          ctx.user.id,
          "assistant",
          responseText,
          input.deploymentId
        );

        return {
          success: true,
          response,
        };
      } catch (error) {
        console.error("Chat error:", error);
        throw new Error("Failed to process chat message");
      }
    }),

  // Generate deployment plan from conversation
  generatePlan: protectedProcedure
    .input(z.object({
      deploymentId: z.number().int(),
    }))
    .mutation(async ({ input }) => {
      try {
        // Get conversation history
        const messages = await db.getChatHistoryByDeployment(input.deploymentId);
        const conversationHistory = messages.map((m) => ({
          role: m.role,
          content: m.content,
        }));

        if (conversationHistory.length === 0) {
          throw new Error("No conversation history found");
        }

        // Generate plan
        const plan = await aiService.generateDeploymentPlan(conversationHistory);

        return {
          success: true,
          plan,
        };
      } catch (error) {
        console.error("Plan generation error:", error);
        throw new Error("Failed to generate deployment plan");
      }
    }),

  // Evaluate volunteer verification responses
  evaluateVerification: protectedProcedure
    .input(z.object({
      roleId: z.number().int(),
      volunteerId: z.number().int(),
      deploymentId: z.number().int(),
      responses: z.array(z.object({
        question: z.string(),
        answer: z.string(),
      })),
    }))
    .mutation(async ({ input }) => {
      try {
        // Get role details
        const role = await db.getRoleById(input.roleId);
        if (!role) throw new Error("Role not found");

        // Get verification questions
        const questions = (role.verificationQuestions as any) || [];

        // Evaluate responses
        const evaluation = await aiService.evaluateVerificationResponses(
          role.description || role.name,
          questions,
          input.responses
        );

        // Save verification attempt
        await db.createVerificationAttempt({
          volunteerId: input.volunteerId,
          roleId: input.roleId,
          deploymentId: input.deploymentId,
          responses: evaluation.evaluations,
          score: evaluation.score,
          status: evaluation.overallStatus,
          feedback: evaluation.summary,
          attemptNumber: 1,
        });

        // Update volunteer verification status
        await db.updateVolunteerVerificationStatus(
          input.volunteerId,
          evaluation.overallStatus,
          evaluation.score,
          evaluation.overallStatus === "verified" ? new Date() : undefined
        );

        return {
          success: true,
          evaluation,
        };
      } catch (error) {
        console.error("Verification evaluation error:", error);
        throw new Error("Failed to evaluate verification responses");
      }
    }),

  // Generate risk assessment
  assessRisks: protectedProcedure
    .input(z.object({
      objective: z.string(),
      location: z.string(),
      teamSize: z.number().int().positive(),
    }))
    .mutation(async ({ input }) => {
      try {
        const assessment = await aiService.generateRiskAssessment(
          input.objective,
          input.location,
          input.teamSize
        );

        return {
          success: true,
          assessment,
        };
      } catch (error) {
        console.error("Risk assessment error:", error);
        throw new Error("Failed to assess risks");
      }
    }),
});
