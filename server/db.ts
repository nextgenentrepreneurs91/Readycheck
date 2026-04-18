import { eq, and, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, deployments, roles, volunteers, verificationAttempts, chatMessages, notifications, Deployment, Role, Volunteer, VerificationAttempt } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Deployment queries
export async function createDeployment(coordinatorId: number, data: {
  title: string;
  description?: string;
  location: string;
  objective: string;
  teamSize: number;
  resources?: string[];
  risks?: Array<{ risk: string; mitigation: string }>;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(deployments).values({
    coordinatorId,
    title: data.title,
    description: data.description,
    location: data.location,
    objective: data.objective,
    teamSize: data.teamSize,
    resources: data.resources ? JSON.stringify(data.resources) : JSON.stringify([]),
    risks: data.risks ? JSON.stringify(data.risks) : JSON.stringify([]),
  });

  return result;
}

export async function getDeploymentById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.select().from(deployments).where(eq(deployments.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getDeploymentsByCoordinator(coordinatorId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.select().from(deployments)
    .where(eq(deployments.coordinatorId, coordinatorId))
    .orderBy(desc(deployments.createdAt));
}

export async function updateDeploymentStatus(id: number, status: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.update(deployments)
    .set({ status: status as any, updatedAt: new Date() })
    .where(eq(deployments.id, id));
}

// Role queries
export async function createRole(deploymentId: number, data: {
  name: string;
  description?: string;
  instructions: string;
  isCritical: boolean;
  verificationQuestions?: Array<{ question: string; expectedKeywords?: string[] }>;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(roles).values({
    deploymentId,
    name: data.name,
    description: data.description,
    instructions: data.instructions,
    isCritical: data.isCritical,
    verificationQuestions: data.verificationQuestions ? JSON.stringify(data.verificationQuestions) : JSON.stringify([]),
  });
}

export async function getRolesByDeployment(deploymentId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.select().from(roles).where(eq(roles.deploymentId, deploymentId));
}

export async function getRoleById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.select().from(roles).where(eq(roles.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

// Volunteer queries
export async function assignVolunteer(deploymentId: number, roleId: number, data: {
  userId?: number;
  name: string;
  email?: string;
  phone?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(volunteers).values({
    deploymentId,
    roleId,
    userId: data.userId,
    name: data.name,
    email: data.email,
    phone: data.phone,
  });
}

export async function getVolunteersByDeployment(deploymentId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.select().from(volunteers).where(eq(volunteers.deploymentId, deploymentId));
}

export async function getVolunteerById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.select().from(volunteers).where(eq(volunteers.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function updateVolunteerVerificationStatus(id: number, status: string, score: number, verifiedAt?: Date) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.update(volunteers)
    .set({
      verificationStatus: status as any,
      verificationScore: score.toString() as any,
      verifiedAt: verifiedAt || (status === 'verified' ? new Date() : null),
      updatedAt: new Date(),
    })
    .where(eq(volunteers.id, id));
}

// Verification attempt queries
export async function createVerificationAttempt(data: {
  volunteerId: number;
  roleId: number;
  deploymentId: number;
  responses: Array<{ question: string; answer: string; isCorrect: boolean }>;
  score: number;
  status: string;
  feedback?: string;
  attemptNumber: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(verificationAttempts).values({
    volunteerId: data.volunteerId,
    roleId: data.roleId,
    deploymentId: data.deploymentId,
    responses: JSON.stringify(data.responses),
    score: data.score.toString() as any,
    status: data.status as any,
    feedback: data.feedback,
    attemptNumber: data.attemptNumber,
  });
}

export async function getVerificationAttemptsByVolunteer(volunteerId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.select().from(verificationAttempts)
    .where(eq(verificationAttempts.volunteerId, volunteerId))
    .orderBy(desc(verificationAttempts.createdAt));
}

// Chat message queries
export async function saveChatMessage(userId: number, role: string, content: string, deploymentId?: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(chatMessages).values({
    userId,
    role: role as any,
    content,
    deploymentId,
  });
}

export async function getChatHistoryByDeployment(deploymentId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.select().from(chatMessages)
    .where(eq(chatMessages.deploymentId, deploymentId))
    .orderBy(chatMessages.createdAt);
}

// Notification queries
export async function createNotification(userId: number, data: {
  deploymentId?: number;
  volunteerId?: number;
  type: string;
  title: string;
  message: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(notifications).values({
    userId,
    deploymentId: data.deploymentId,
    volunteerId: data.volunteerId,
    type: data.type as any,
    title: data.title,
    message: data.message,
  });
}

export async function getNotificationsByUser(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.select().from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt));
}

export async function markNotificationAsRead(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.update(notifications)
    .set({ isRead: true })
    .where(eq(notifications.id, id));
}
