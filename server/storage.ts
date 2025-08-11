import {
  users,
  clients,
  cases,
  documents,
  tasks,
  auditLog,
  type User,
  type Client,
  type Case,
  type Document,
  type Task,
  type AuditLog,
  type InsertUser,
  type InsertClient,
  type InsertCase,
  type InsertDocument,
  type InsertTask,
  type InsertAuditLog,
  type CaseWithRelations,
  type ClientWithCases,
  type TaskWithRelations,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or, like, count } from "drizzle-orm";
import bcrypt from "bcrypt";

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(
    id: number,
    updates: Partial<InsertUser>
  ): Promise<User | undefined>;
  deleteUser(id: number): Promise<boolean>;
  getUsers(): Promise<User[]>;

  // Client operations
  getClient(id: number): Promise<Client | undefined>;
  getClientWithCases(id: number): Promise<ClientWithCases | undefined>;
  createClient(client: InsertClient): Promise<Client>;
  updateClient(
    id: number,
    updates: Partial<InsertClient>
  ): Promise<Client | undefined>;
  deleteClient(id: number): Promise<boolean>;
  getClients(): Promise<Client[]>;
  searchClients(query: string): Promise<Client[]>;

  // Case operations
  getCase(id: number): Promise<Case | undefined>;
  getCaseWithRelations(id: number): Promise<CaseWithRelations | undefined>;
  createCase(caseData: InsertCase): Promise<Case>;
  updateCase(
    id: number,
    updates: Partial<InsertCase>
  ): Promise<Case | undefined>;
  deleteCase(id: number): Promise<boolean>;
  getCases(): Promise<CaseWithRelations[]>;
  getCasesByLawyer(lawyerId: number): Promise<CaseWithRelations[]>;
  getCasesByClient(clientId: number): Promise<CaseWithRelations[]>;
  searchCases(query: string): Promise<CaseWithRelations[]>;

  // Document operations
  getDocument(id: number): Promise<Document | undefined>;
  createDocument(document: InsertDocument): Promise<Document>;
  updateDocument(
    id: number,
    updates: Partial<InsertDocument>
  ): Promise<Document | undefined>;
  deleteDocument(id: number): Promise<boolean>;
  getDocuments(): Promise<Document[]>;
  getDocumentsByCase(caseId: number): Promise<Document[]>;
  getDocumentsByClient(clientId: number): Promise<Document[]>;

  // Task operations
  getTask(id: number): Promise<Task | undefined>;
  getTaskWithRelations(id: number): Promise<TaskWithRelations | undefined>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(
    id: number,
    updates: Partial<InsertTask>
  ): Promise<Task | undefined>;
  deleteTask(id: number): Promise<boolean>;
  getTasks(): Promise<TaskWithRelations[]>;
  getTasksByAssignee(assigneeId: number): Promise<TaskWithRelations[]>;
  getTasksByCase(caseId: number): Promise<TaskWithRelations[]>;
  getOverdueTasks(): Promise<TaskWithRelations[]>;

  // Audit log operations
  createAuditLog(log: InsertAuditLog): Promise<AuditLog>;
  getAuditLogs(): Promise<AuditLog[]>;
  getAuditLogsByUser(userId: number): Promise<AuditLog[]>;

  // Statistics
  getStatistics(): Promise<{
    totalCases: number;
    activeClients: number;
    pendingTasks: number;
    upcomingDeadlines: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const x = await db.select().from(users);
    console.log("X:", x);
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.username, username));
    console.log("User:", user);
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(userData: InsertUser): Promise<User> {
    const hashedPassword = await bcrypt.hash(userData.password, 10);

    const [user] = await db
      .insert(users)
      .values({
        ...userData,
        password: hashedPassword,
      })
      .returning();

    return user;
  }

  async updateUser(
    id: number,
    updates: Partial<InsertUser>
  ): Promise<User | undefined> {
    if (updates.password) {
      updates.password = await bcrypt.hash(updates.password, 10);
    }

    const [user] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();

    return user;
  }

  async deleteUser(id: number): Promise<boolean> {
    const result = await db.delete(users).where(eq(users.id, id));
    return result.count > 0;
  }

  async getUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  // Client operations
  async getClient(id: number): Promise<Client | undefined> {
    const [client] = await db.select().from(clients).where(eq(clients.id, id));
    return client;
  }

  async getClientWithCases(id: number): Promise<ClientWithCases | undefined> {
    const [client] = await db.select().from(clients).where(eq(clients.id, id));
    if (!client) return undefined;

    const clientCases = await db
      .select()
      .from(cases)
      .where(eq(cases.clientId, id));

    return {
      ...client,
      cases: clientCases,
    };
  }

  async createClient(clientData: InsertClient): Promise<Client> {
    const clientNumber = `CL-${Date.now().toString().slice(-6)}`;

    const [client] = await db
      .insert(clients)
      .values({
        ...clientData,
        clientNumber,
      })
      .returning();

    return client;
  }

  async updateClient(
    id: number,
    updates: Partial<InsertClient>
  ): Promise<Client | undefined> {
    const [client] = await db
      .update(clients)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(clients.id, id))
      .returning();

    return client;
  }

  async deleteClient(id: number): Promise<boolean> {
    const result = await db.delete(clients).where(eq(clients.id, id));
    return result.count > 0;
  }

  async getClients(): Promise<Client[]> {
    return await db.select().from(clients).orderBy(desc(clients.createdAt));
  }

  async searchClients(query: string): Promise<Client[]> {
    return await db
      .select()
      .from(clients)
      .where(
        or(
          like(clients.firstName, `%${query}%`),
          like(clients.lastName, `%${query}%`),
          like(clients.email, `%${query}%`),
          like(clients.phone, `%${query}%`),
          like(clients.clientNumber, `%${query}%`)
        )
      )
      .orderBy(desc(clients.createdAt));
  }

  // Case operations
  async getCase(id: number): Promise<Case | undefined> {
    const [caseData] = await db.select().from(cases).where(eq(cases.id, id));
    return caseData;
  }

  async getCaseWithRelations(
    id: number
  ): Promise<CaseWithRelations | undefined> {
    const [caseData] = await db.select().from(cases).where(eq(cases.id, id));
    if (!caseData) return undefined;

    const [client] = await db
      .select()
      .from(clients)
      .where(eq(clients.id, caseData.clientId!));
    const [lawyer] = await db
      .select()
      .from(users)
      .where(eq(users.id, caseData.lawyerId!));
    const caseDocuments = await db
      .select()
      .from(documents)
      .where(eq(documents.caseId, id));
    const caseTasks = await db.select().from(tasks).where(eq(tasks.caseId, id));

    return {
      ...caseData,
      client,
      lawyer,
      documents: caseDocuments,
      tasks: caseTasks,
    };
  }

  async createCase(caseData: InsertCase): Promise<Case> {
    const caseNumber = `#${new Date().getFullYear()}-${Date.now()
      .toString()
      .slice(-3)}`;

    const [newCase] = await db
      .insert(cases)
      .values({
        ...caseData,
        caseNumber,
      })
      .returning();

    return newCase;
  }

  async updateCase(
    id: number,
    updates: Partial<InsertCase>
  ): Promise<Case | undefined> {
    const [caseData] = await db
      .update(cases)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(cases.id, id))
      .returning();

    return caseData;
  }

  async deleteCase(id: number): Promise<boolean> {
    const result = await db.delete(cases).where(eq(cases.id, id));
    return result.count > 0;
  }

  async getCases(): Promise<CaseWithRelations[]> {
    const allCases = await db
      .select()
      .from(cases)
      .orderBy(desc(cases.createdAt));

    const casesWithRelations = await Promise.all(
      allCases.map(async (caseData) => {
        const [client] = await db
          .select()
          .from(clients)
          .where(eq(clients.id, caseData.clientId!));
        const [lawyer] = await db
          .select()
          .from(users)
          .where(eq(users.id, caseData.lawyerId!));

        return {
          ...caseData,
          client,
          lawyer,
        };
      })
    );

    return casesWithRelations;
  }

  async getCasesByLawyer(lawyerId: number): Promise<CaseWithRelations[]> {
    const lawyerCases = await db
      .select()
      .from(cases)
      .where(eq(cases.lawyerId, lawyerId));

    const casesWithRelations = await Promise.all(
      lawyerCases.map(async (caseData) => {
        const [client] = await db
          .select()
          .from(clients)
          .where(eq(clients.id, caseData.clientId!));
        const [lawyer] = await db
          .select()
          .from(users)
          .where(eq(users.id, caseData.lawyerId!));

        return {
          ...caseData,
          client,
          lawyer,
        };
      })
    );

    return casesWithRelations;
  }

  async getCasesByClient(clientId: number): Promise<CaseWithRelations[]> {
    const clientCases = await db
      .select()
      .from(cases)
      .where(eq(cases.clientId, clientId));

    const casesWithRelations = await Promise.all(
      clientCases.map(async (caseData) => {
        const [client] = await db
          .select()
          .from(clients)
          .where(eq(clients.id, caseData.clientId!));
        const [lawyer] = await db
          .select()
          .from(users)
          .where(eq(users.id, caseData.lawyerId!));

        return {
          ...caseData,
          client,
          lawyer,
        };
      })
    );

    return casesWithRelations;
  }

  async searchCases(query: string): Promise<CaseWithRelations[]> {
    const searchResults = await db
      .select()
      .from(cases)
      .where(
        or(
          like(cases.title, `%${query}%`),
          like(cases.caseNumber, `%${query}%`),
          like(cases.description, `%${query}%`)
        )
      )
      .orderBy(desc(cases.createdAt));

    const casesWithRelations = await Promise.all(
      searchResults.map(async (caseData) => {
        const [client] = await db
          .select()
          .from(clients)
          .where(eq(clients.id, caseData.clientId!));
        const [lawyer] = await db
          .select()
          .from(users)
          .where(eq(users.id, caseData.lawyerId!));

        return {
          ...caseData,
          client,
          lawyer,
        };
      })
    );

    return casesWithRelations;
  }

  // Document operations
  async getDocument(id: number): Promise<Document | undefined> {
    const [document] = await db
      .select()
      .from(documents)
      .where(eq(documents.id, id));
    return document;
  }

  async createDocument(documentData: InsertDocument): Promise<Document> {
    const [document] = await db
      .insert(documents)
      .values(documentData)
      .returning();

    return document;
  }

  async updateDocument(
    id: number,
    updates: Partial<InsertDocument>
  ): Promise<Document | undefined> {
    const [document] = await db
      .update(documents)
      .set(updates)
      .where(eq(documents.id, id))
      .returning();

    return document;
  }

  async deleteDocument(id: number): Promise<boolean> {
    const result = await db.delete(documents).where(eq(documents.id, id));
    return result.count > 0;
  }

  async getDocuments(): Promise<Document[]> {
    return await db.select().from(documents).orderBy(desc(documents.createdAt));
  }

  async getDocumentsByCase(caseId: number): Promise<Document[]> {
    return await db
      .select()
      .from(documents)
      .where(eq(documents.caseId, caseId));
  }

  async getDocumentsByClient(clientId: number): Promise<Document[]> {
    return await db
      .select()
      .from(documents)
      .where(eq(documents.clientId, clientId));
  }

  // Task operations
  async getTask(id: number): Promise<Task | undefined> {
    const [task] = await db.select().from(tasks).where(eq(tasks.id, id));
    return task;
  }

  async getTaskWithRelations(
    id: number
  ): Promise<TaskWithRelations | undefined> {
    const [task] = await db.select().from(tasks).where(eq(tasks.id, id));
    if (!task) return undefined;

    const [assignedTo] = await db
      .select()
      .from(users)
      .where(eq(users.id, task.assignedTo!));
    const [createdBy] = await db
      .select()
      .from(users)
      .where(eq(users.id, task.createdBy!));
    const [caseData] = await db
      .select()
      .from(cases)
      .where(eq(cases.id, task.caseId!));

    return {
      ...task,
      assignedTo,
      createdBy,
      case: caseData,
    };
  }

  async createTask(taskData: InsertTask): Promise<Task> {
    const [task] = await db.insert(tasks).values(taskData).returning();

    return task;
  }

  async updateTask(
    id: number,
    updates: Partial<InsertTask>
  ): Promise<Task | undefined> {
    const [task] = await db
      .update(tasks)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(tasks.id, id))
      .returning();

    return task;
  }

  async deleteTask(id: number): Promise<boolean> {
    const result = await db.delete(tasks).where(eq(tasks.id, id));
    return result.count > 0;
  }

  async getTasks(): Promise<TaskWithRelations[]> {
    const allTasks = await db
      .select()
      .from(tasks)
      .orderBy(desc(tasks.createdAt));

    const tasksWithRelations = await Promise.all(
      allTasks.map(async (task) => {
        const [assignedTo] = await db
          .select()
          .from(users)
          .where(eq(users.id, task.assignedTo!));
        const [createdBy] = await db
          .select()
          .from(users)
          .where(eq(users.id, task.createdBy!));
        const [caseData] = await db
          .select()
          .from(cases)
          .where(eq(cases.id, task.caseId!));

        return {
          ...task,
          assignedTo,
          createdBy,
          case: caseData,
        };
      })
    );

    return tasksWithRelations;
  }

  async getTasksByAssignee(assigneeId: number): Promise<TaskWithRelations[]> {
    const assigneeTasks = await db
      .select()
      .from(tasks)
      .where(eq(tasks.assignedTo, assigneeId));

    const tasksWithRelations = await Promise.all(
      assigneeTasks.map(async (task) => {
        const [assignedTo] = await db
          .select()
          .from(users)
          .where(eq(users.id, task.assignedTo!));
        const [createdBy] = await db
          .select()
          .from(users)
          .where(eq(users.id, task.createdBy!));
        const [caseData] = await db
          .select()
          .from(cases)
          .where(eq(cases.id, task.caseId!));

        return {
          ...task,
          assignedTo,
          createdBy,
          case: caseData,
        };
      })
    );

    return tasksWithRelations;
  }

  async getTasksByCase(caseId: number): Promise<TaskWithRelations[]> {
    const caseTasks = await db
      .select()
      .from(tasks)
      .where(eq(tasks.caseId, caseId));

    const tasksWithRelations = await Promise.all(
      caseTasks.map(async (task) => {
        const [assignedTo] = await db
          .select()
          .from(users)
          .where(eq(users.id, task.assignedTo!));
        const [createdBy] = await db
          .select()
          .from(users)
          .where(eq(users.id, task.createdBy!));
        const [caseData] = await db
          .select()
          .from(cases)
          .where(eq(cases.id, task.caseId!));

        return {
          ...task,
          assignedTo,
          createdBy,
          case: caseData,
        };
      })
    );

    return tasksWithRelations;
  }

  async getOverdueTasks(): Promise<TaskWithRelations[]> {
    const now = new Date();
    const overdueTasks = await db
      .select()
      .from(tasks)
      .where(and(tasks.dueDate < now, tasks.status !== "completed"));

    const tasksWithRelations = await Promise.all(
      overdueTasks.map(async (task) => {
        const [assignedTo] = await db
          .select()
          .from(users)
          .where(eq(users.id, task.assignedTo!));
        const [createdBy] = await db
          .select()
          .from(users)
          .where(eq(users.id, task.createdBy!));
        const [caseData] = await db
          .select()
          .from(cases)
          .where(eq(cases.id, task.caseId!));

        return {
          ...task,
          assignedTo,
          createdBy,
          case: caseData,
        };
      })
    );

    return tasksWithRelations;
  }

  // Audit log operations
  async createAuditLog(logData: InsertAuditLog): Promise<AuditLog> {
    const [log] = await db.insert(auditLog).values(logData).returning();

    return log;
  }

  async getAuditLogs(): Promise<AuditLog[]> {
    return await db.select().from(auditLog).orderBy(desc(auditLog.timestamp));
  }

  async getAuditLogsByUser(userId: number): Promise<AuditLog[]> {
    return await db
      .select()
      .from(auditLog)
      .where(eq(auditLog.userId, userId))
      .orderBy(desc(auditLog.timestamp));
  }

  // Statistics
  async getStatistics(): Promise<{
    totalCases: number;
    activeClients: number;
    pendingTasks: number;
    upcomingDeadlines: number;
  }> {
    const [totalCasesResult] = await db.select({ count: count() }).from(cases);
    const [activeClientsResult] = await db
      .select({ count: count() })
      .from(clients);
    const [pendingTasksResult] = await db
      .select({ count: count() })
      .from(tasks)
      .where(eq(tasks.status, "pending"));

    const now = new Date();
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const [upcomingDeadlinesResult] = await db
      .select({ count: count() })
      .from(tasks)
      .where(
        and(
          tasks.dueDate >= now,
          tasks.dueDate <= nextWeek,
          tasks.status !== "completed"
        )
      );

    return {
      totalCases: totalCasesResult.count,
      activeClients: activeClientsResult.count,
      pendingTasks: pendingTasksResult.count,
      upcomingDeadlines: upcomingDeadlinesResult.count,
    };
  }
}

export const storage = new DatabaseStorage();
