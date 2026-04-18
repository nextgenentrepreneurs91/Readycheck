import { invokeLLM } from "./_core/llm";

/**
 * Generate a structured deployment plan from user conversation
 */
export async function generateDeploymentPlan(conversationHistory: Array<{ role: string; content: string }>) {
  const systemPrompt = `You are an expert deployment coordinator AI. Based on the user's conversation, generate a structured deployment plan.

Return a JSON object with this exact structure:
{
  "title": "string - brief deployment title",
  "objective": "string - clear deployment objective",
  "location": "string - deployment location",
  "teamSize": number,
  "resources": ["string array of available resources"],
  "risks": [
    {
      "risk": "string - identified risk",
      "mitigation": "string - mitigation strategy"
    }
  ],
  "suggestedRoles": [
    {
      "name": "string - role name",
      "description": "string - role description",
      "isCritical": boolean,
      "responsibilities": ["string array of key responsibilities"],
      "verificationQuestions": [
        {
          "question": "string - action-based question",
          "expectedKeywords": ["string array of expected answer keywords"]
        }
      ]
    }
  ]
}`;

  const response = await invokeLLM({
    messages: [
      { role: "system", content: systemPrompt },
      ...conversationHistory.map((msg) => ({
        role: msg.role as "user" | "assistant" | "system",
        content: msg.content,
      })),
      {
        role: "user",
        content:
          "Based on our conversation, please generate the deployment plan in the JSON format specified.",
      },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "deployment_plan",
        strict: true,
        schema: {
          type: "object",
          properties: {
            title: { type: "string" },
            objective: { type: "string" },
            location: { type: "string" },
            teamSize: { type: "number" },
            resources: {
              type: "array",
              items: { type: "string" },
            },
            risks: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  risk: { type: "string" },
                  mitigation: { type: "string" },
                },
                required: ["risk", "mitigation"],
              },
            },
            suggestedRoles: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  description: { type: "string" },
                  isCritical: { type: "boolean" },
                  responsibilities: {
                    type: "array",
                    items: { type: "string" },
                  },
                  verificationQuestions: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        question: { type: "string" },
                        expectedKeywords: {
                          type: "array",
                          items: { type: "string" },
                        },
                      },
                      required: ["question", "expectedKeywords"],
                    },
                  },
                },
                required: [
                  "name",
                  "description",
                  "isCritical",
                  "responsibilities",
                  "verificationQuestions",
                ],
              },
            },
          },
          required: [
            "title",
            "objective",
            "location",
            "teamSize",
            "resources",
            "risks",
            "suggestedRoles",
          ],
          additionalProperties: false,
        },
      },
    },
  });

  try {
    const content = response.choices[0]?.message.content;
    if (!content || typeof content !== "string") throw new Error("No response from LLM");
    return JSON.parse(content);
  } catch (error) {
    console.error("Failed to parse deployment plan:", error);
    throw new Error("Failed to generate deployment plan");
  }
}

/**
 * Generate AI response for chat conversation
 */
export async function generateChatResponse(
  conversationHistory: Array<{ role: string; content: string }>,
  userMessage: string
) {
  const systemPrompt = `You are ReadyCheck AI, an expert deployment coordinator assistant. Your role is to help users plan and organize volunteer deployments.

Guidelines:
- Ask clarifying questions about deployment objectives, location, team size, and resources
- Provide practical advice on role definition and risk management
- Be concise and structured in your responses
- Use markdown formatting for clarity
- After gathering sufficient information, offer to generate a deployment plan
- Always prioritize volunteer safety and clear communication`;

  const response = await invokeLLM({
    messages: [
      { role: "system", content: systemPrompt },
      ...conversationHistory.map((msg) => ({
        role: msg.role as "user" | "assistant" | "system",
        content: msg.content,
      })),
      { role: "user", content: userMessage },
    ],
  });

  return response.choices[0]?.message.content || "I encountered an error processing your request.";
}

/**
 * Evaluate volunteer verification responses
 */
export async function evaluateVerificationResponses(
  roleDescription: string,
  verificationQuestions: Array<{
    question: string;
    expectedKeywords?: string[];
  }>,
  responses: Array<{
    question: string;
    answer: string;
  }>
) {
  const systemPrompt = `You are an expert evaluator of volunteer understanding and readiness. Evaluate the provided responses to verification questions.

For each response, determine if the volunteer demonstrates adequate understanding. Return a JSON object with:
{
  "evaluations": [
    {
      "question": "string",
      "answer": "string",
      "isCorrect": boolean,
      "feedback": "string - constructive feedback"
    }
  ],
  "overallStatus": "verified" | "needs_attention" | "not_verified",
  "score": number (0-100),
  "summary": "string - brief overall assessment"
}`;

  const questionsText = verificationQuestions
    .map((q, i) => `Q${i + 1}: ${q.question}`)
    .join("\n");

  const responsesText = responses
    .map((r, i) => `Q${i + 1} Answer: ${r.answer}`)
    .join("\n");

  const response = await invokeLLM({
    messages: [
      { role: "system", content: systemPrompt },
      {
        role: "user",
        content: `Role Description: ${roleDescription}\n\nVerification Questions:\n${questionsText}\n\nVolunteer Responses:\n${responsesText}\n\nPlease evaluate these responses and provide feedback.`,
      },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "verification_evaluation",
        strict: true,
        schema: {
          type: "object",
          properties: {
            evaluations: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  question: { type: "string" },
                  answer: { type: "string" },
                  isCorrect: { type: "boolean" },
                  feedback: { type: "string" },
                },
                required: ["question", "answer", "isCorrect", "feedback"],
              },
            },
            overallStatus: {
              type: "string",
              enum: ["verified", "needs_attention", "not_verified"],
            },
            score: { type: "number", minimum: 0, maximum: 100 },
            summary: { type: "string" },
          },
          required: ["evaluations", "overallStatus", "score", "summary"],
          additionalProperties: false,
        },
      },
    },
  });

  try {
    const content = response.choices[0]?.message.content;
    if (!content || typeof content !== "string") throw new Error("No response from LLM");
    return JSON.parse(content);
  } catch (error) {
    console.error("Failed to parse verification evaluation:", error);
    throw new Error("Failed to evaluate verification responses");
  }
}

/**
 * Generate risk assessment for a deployment
 */
export async function generateRiskAssessment(deploymentObjective: string, location: string, teamSize: number) {
  const systemPrompt = `You are a deployment risk assessment expert. Analyze the provided deployment details and identify potential risks.

Return a JSON object with:
{
  "risks": [
    {
      "risk": "string - identified risk",
      "severity": "high" | "medium" | "low",
      "mitigation": "string - mitigation strategy",
      "preventiveMeasures": ["string array of preventive measures"]
    }
  ],
  "overallRiskLevel": "high" | "medium" | "low",
  "recommendations": ["string array of key recommendations"]
}`;

  const response = await invokeLLM({
    messages: [
      { role: "system", content: systemPrompt },
      {
        role: "user",
        content: `Deployment Objective: ${deploymentObjective}\nLocation: ${location}\nTeam Size: ${teamSize}\n\nPlease assess the risks for this deployment.`,
      },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "risk_assessment",
        strict: true,
        schema: {
          type: "object",
          properties: {
            risks: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  risk: { type: "string" },
                  severity: {
                    type: "string",
                    enum: ["high", "medium", "low"],
                  },
                  mitigation: { type: "string" },
                  preventiveMeasures: {
                    type: "array",
                    items: { type: "string" },
                  },
                },
                required: ["risk", "severity", "mitigation", "preventiveMeasures"],
              },
            },
            overallRiskLevel: {
              type: "string",
              enum: ["high", "medium", "low"],
            },
            recommendations: {
              type: "array",
              items: { type: "string" },
            },
          },
          required: ["risks", "overallRiskLevel", "recommendations"],
          additionalProperties: false,
        },
      },
    },
  });

  try {
    const content = response.choices[0]?.message.content;
    if (!content || typeof content !== "string") throw new Error("No response from LLM");
    return JSON.parse(content);
  } catch (error) {
    console.error("Failed to parse risk assessment:", error);
    throw new Error("Failed to generate risk assessment");
  }
}
