import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  authenticateToken,
  requireRole,
  generateToken,
  type AuthenticatedRequest,
} from "./middleware/auth";
import { upload } from "./middleware/upload";
import bcrypt from "bcrypt";
import {
  insertUserSchema,
  insertClientSchema,
  insertCaseSchema,
  insertTaskSchema,
} from "@shared/schema";
import { z } from "zod";

const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = loginSchema.parse(req.body);
      console.log("Req.body:", req.body);

      const user = await storage.getUserByUsername(username);
      console.log("User:", user);
      if (!user || !user.isActive) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const token = generateToken(user);

      // Log login activity
      await storage.createAuditLog({
        userId: user.id,
        action: "login",
        entityType: "user",
        entityId: user.id,
        newValues: { timestamp: new Date() },
      });

      res.json({
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
        },
      });
    } catch (error) {
      res.status(400).json({ message: "Invalid request" });
    }
  });

  app.get(
    "/api/auth/me",
    authenticateToken,
    async (req: AuthenticatedRequest, res) => {
      const user = await storage.getUser(req.user!.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json({
        id: user.id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      });
    }
  );

  // User routes
  app.get(
    "/api/users",
    authenticateToken,
    requireRole(["admin"]),
    async (req, res) => {
      try {
        const users = await storage.getUsers();
        res.json(
          users.map((user) => ({
            id: user.id,
            username: user.username,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role,
            isActive: user.isActive,
            createdAt: user.createdAt,
          }))
        );
      } catch (error) {
        res.status(500).json({ message: "Failed to fetch users" });
      }
    }
  );

  app.post(
    "/api/users",
    authenticateToken,
    requireRole(["admin"]),
    async (req: AuthenticatedRequest, res) => {
      try {
        const userData = insertUserSchema.parse(req.body);
        const user = await storage.createUser(userData);

        // Log user creation
        await storage.createAuditLog({
          userId: req.user!.id,
          action: "create",
          entityType: "user",
          entityId: user.id,
          newValues: {
            username: user.username,
            email: user.email,
            role: user.role,
          },
        });

        res.status(201).json({
          id: user.id,
          username: user.username,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          isActive: user.isActive,
          createdAt: user.createdAt,
        });
      } catch (error) {
        res.status(400).json({ message: "Invalid user data" });
      }
    }
  );

  app.put(
    "/api/users/:id",
    authenticateToken,
    requireRole(["admin"]),
    async (req: AuthenticatedRequest, res) => {
      try {
        const id = parseInt(req.params.id);
        const updates = insertUserSchema.partial().parse(req.body);

        const oldUser = await storage.getUser(id);
        const user = await storage.updateUser(id, updates);

        if (!user) {
          return res.status(404).json({ message: "User not found" });
        }

        // Log user update
        await storage.createAuditLog({
          userId: req.user!.id,
          action: "update",
          entityType: "user",
          entityId: user.id,
          oldValues: oldUser
            ? {
                username: oldUser.username,
                email: oldUser.email,
                role: oldUser.role,
              }
            : null,
          newValues: {
            username: user.username,
            email: user.email,
            role: user.role,
          },
        });

        res.json({
          id: user.id,
          username: user.username,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          isActive: user.isActive,
          createdAt: user.createdAt,
        });
      } catch (error) {
        res.status(400).json({ message: "Invalid user data" });
      }
    }
  );

  app.delete(
    "/api/users/:id",
    authenticateToken,
    requireRole(["admin"]),
    async (req: AuthenticatedRequest, res) => {
      try {
        const id = parseInt(req.params.id);
        const user = await storage.getUser(id);
        const deleted = await storage.deleteUser(id);

        if (!deleted) {
          return res.status(404).json({ message: "User not found" });
        }

        // Log user deletion
        await storage.createAuditLog({
          userId: req.user!.id,
          action: "delete",
          entityType: "user",
          entityId: id,
          oldValues: user
            ? { username: user.username, email: user.email, role: user.role }
            : null,
        });

        res.json({ message: "User deleted successfully" });
      } catch (error) {
        res.status(500).json({ message: "Failed to delete user" });
      }
    }
  );

  // Client routes
  app.get("/api/clients", authenticateToken, async (req, res) => {
    try {
      const clients = await storage.getClients();
      res.json(clients);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch clients" });
    }
  });

  app.post(
    "/api/clients",
    authenticateToken,
    async (req: AuthenticatedRequest, res) => {
      try {
        const clientData = insertClientSchema.parse(req.body);
        const client = await storage.createClient(clientData);

        // Log client creation
        await storage.createAuditLog({
          userId: req.user!.id,
          action: "create",
          entityType: "client",
          entityId: client.id,
          newValues: {
            firstName: client.firstName,
            lastName: client.lastName,
            email: client.email,
          },
        });

        res.status(201).json(client);
      } catch (error) {
        res.status(400).json({ message: "Invalid client data" });
      }
    }
  );

  app.put(
    "/api/clients/:id",
    authenticateToken,
    async (req: AuthenticatedRequest, res) => {
      try {
        const id = parseInt(req.params.id);
        const updates = insertClientSchema.partial().parse(req.body);

        const oldClient = await storage.getClient(id);
        const client = await storage.updateClient(id, updates);

        if (!client) {
          return res.status(404).json({ message: "Client not found" });
        }

        // Log client update
        await storage.createAuditLog({
          userId: req.user!.id,
          action: "update",
          entityType: "client",
          entityId: client.id,
          oldValues: oldClient
            ? {
                firstName: oldClient.firstName,
                lastName: oldClient.lastName,
                email: oldClient.email,
              }
            : null,
          newValues: {
            firstName: client.firstName,
            lastName: client.lastName,
            email: client.email,
          },
        });

        res.json(client);
      } catch (error) {
        res.status(400).json({ message: "Invalid client data" });
      }
    }
  );

  app.delete(
    "/api/clients/:id",
    authenticateToken,
    async (req: AuthenticatedRequest, res) => {
      try {
        const id = parseInt(req.params.id);
        const client = await storage.getClient(id);
        const deleted = await storage.deleteClient(id);

        if (!deleted) {
          return res.status(404).json({ message: "Client not found" });
        }

        // Log client deletion
        await storage.createAuditLog({
          userId: req.user!.id,
          action: "delete",
          entityType: "client",
          entityId: id,
          oldValues: client
            ? {
                firstName: client.firstName,
                lastName: client.lastName,
                email: client.email,
              }
            : null,
        });

        res.json({ message: "Client deleted successfully" });
      } catch (error) {
        res.status(500).json({ message: "Failed to delete client" });
      }
    }
  );

  // Case routes
  app.get(
    "/api/cases",
    authenticateToken,
    async (req: AuthenticatedRequest, res) => {
      try {
        let cases;
        if (req.user!.role === "lawyer") {
          cases = await storage.getCasesByLawyer(req.user!.id);
        } else {
          cases = await storage.getCases();
        }
        res.json(cases);
      } catch (error) {
        res.status(500).json({ message: "Failed to fetch cases" });
      }
    }
  );

  app.post(
    "/api/cases",
    authenticateToken,
    async (req: AuthenticatedRequest, res) => {
      try {
        console.log("Req.body:", req.body);
        const caseData = insertCaseSchema.parse(req.body);
        console.log("Case Data:", caseData);
        const newCase = await storage.createCase(caseData);

        // Log case creation
        await storage.createAuditLog({
          userId: req.user!.id,
          action: "create",
          entityType: "case",
          entityId: newCase.id,
          newValues: {
            title: newCase.title,
            type: newCase.type,
            status: newCase.status,
          },
        });

        res.status(201).json(newCase);
      } catch (error) {
        res.status(400).json({ message: "Invalid case data" });
      }
    }
  );

  app.put(
    "/api/cases/:id",
    authenticateToken,
    async (req: AuthenticatedRequest, res) => {
      try {
        const id = parseInt(req.params.id);
        const updates = insertCaseSchema.partial().parse(req.body);

        const oldCase = await storage.getCase(id);
        const caseData = await storage.updateCase(id, updates);

        if (!caseData) {
          return res.status(404).json({ message: "Case not found" });
        }

        // Log case update
        await storage.createAuditLog({
          userId: req.user!.id,
          action: "update",
          entityType: "case",
          entityId: caseData.id,
          oldValues: oldCase
            ? {
                title: oldCase.title,
                type: oldCase.type,
                status: oldCase.status,
              }
            : null,
          newValues: {
            title: caseData.title,
            type: caseData.type,
            status: caseData.status,
          },
        });

        res.json(caseData);
      } catch (error) {
        res.status(400).json({ message: "Invalid case data" });
      }
    }
  );

  app.delete(
    "/api/cases/:id",
    authenticateToken,
    async (req: AuthenticatedRequest, res) => {
      try {
        const id = parseInt(req.params.id);
        const caseData = await storage.getCase(id);
        const deleted = await storage.deleteCase(id);

        if (!deleted) {
          return res.status(404).json({ message: "Case not found" });
        }

        // Log case deletion
        await storage.createAuditLog({
          userId: req.user!.id,
          action: "delete",
          entityType: "case",
          entityId: id,
          oldValues: caseData
            ? {
                title: caseData.title,
                type: caseData.type,
                status: caseData.status,
              }
            : null,
        });

        res.json({ message: "Case deleted successfully" });
      } catch (error) {
        res.status(500).json({ message: "Failed to delete case" });
      }
    }
  );

  // Document routes
  app.get("/api/documents", authenticateToken, async (req, res) => {
    try {
      const documents = await storage.getDocuments();
      res.json(documents);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });

  app.post(
    "/api/documents",
    authenticateToken,
    upload.single("file"),
    async (req: AuthenticatedRequest, res) => {
      try {
        if (!req.file) {
          return res.status(400).json({ message: "No file uploaded" });
        }

        const documentData = {
          filename: req.file.filename,
          originalName: req.file.originalname,
          fileSize: req.file.size,
          mimeType: req.file.mimetype,
          filePath: req.file.path,
          caseId: req.body.caseId ? parseInt(req.body.caseId) : undefined,
          clientId: req.body.clientId ? parseInt(req.body.clientId) : undefined,
          uploadedBy: req.user!.id,
          category: req.body.category || "general",
        };

        const document = await storage.createDocument(documentData);

        // Log document upload
        await storage.createAuditLog({
          userId: req.user!.id,
          action: "upload",
          entityType: "document",
          entityId: document.id,
          newValues: {
            filename: document.originalName,
            category: document.category,
          },
        });

        res.status(201).json(document);
      } catch (error) {
        res.status(400).json({ message: "Failed to upload document" });
      }
    }
  );

  app.delete(
    "/api/documents/:id",
    authenticateToken,
    async (req: AuthenticatedRequest, res) => {
      try {
        const id = parseInt(req.params.id);
        const document = await storage.getDocument(id);
        const deleted = await storage.deleteDocument(id);

        if (!deleted) {
          return res.status(404).json({ message: "Document not found" });
        }

        // Log document deletion
        await storage.createAuditLog({
          userId: req.user!.id,
          action: "delete",
          entityType: "document",
          entityId: id,
          oldValues: document
            ? { filename: document.originalName, category: document.category }
            : null,
        });

        res.json({ message: "Document deleted successfully" });
      } catch (error) {
        res.status(500).json({ message: "Failed to delete document" });
      }
    }
  );

  // Task routes
  app.get(
    "/api/tasks",
    authenticateToken,
    async (req: AuthenticatedRequest, res) => {
      try {
        let tasks;
        if (req.user!.role === "lawyer") {
          tasks = await storage.getTasksByAssignee(req.user!.id);
        } else {
          tasks = await storage.getTasks();
        }
        res.json(tasks);
      } catch (error) {
        res.status(500).json({ message: "Failed to fetch tasks" });
      }
    }
  );

  app.post(
    "/api/tasks",
    authenticateToken,
    async (req: AuthenticatedRequest, res) => {
      try {
        console.log("TaskData:", req.body);
        const taskData = insertTaskSchema.parse({
          ...req.body,
          createdBy: req.user!.id,
        });
        console.log("Task Data:", taskData);
        const task = await storage.createTask(taskData);

        // Log task creation
        await storage.createAuditLog({
          userId: req.user!.id,
          action: "create",
          entityType: "task",
          entityId: task.id,
          newValues: {
            title: task.title,
            status: task.status,
            priority: task.priority,
          },
        });

        res.status(201).json(task);
      } catch (error) {
        res.status(400).json({ message: "Invalid task data" });
      }
    }
  );

  app.put(
    "/api/tasks/:id",
    authenticateToken,
    async (req: AuthenticatedRequest, res) => {
      try {
        const id = parseInt(req.params.id);
        const updates = insertTaskSchema.partial().parse(req.body);

        const oldTask = await storage.getTask(id);
        const task = await storage.updateTask(id, updates);

        if (!task) {
          return res.status(404).json({ message: "Task not found" });
        }

        // Log task update
        await storage.createAuditLog({
          userId: req.user!.id,
          action: "update",
          entityType: "task",
          entityId: task.id,
          oldValues: oldTask
            ? {
                title: oldTask.title,
                status: oldTask.status,
                priority: oldTask.priority,
              }
            : null,
          newValues: {
            title: task.title,
            status: task.status,
            priority: task.priority,
          },
        });

        res.json(task);
      } catch (error) {
        res.status(400).json({ message: "Invalid task data" });
      }
    }
  );

  app.delete(
    "/api/tasks/:id",
    authenticateToken,
    async (req: AuthenticatedRequest, res) => {
      try {
        const id = parseInt(req.params.id);
        const task = await storage.getTask(id);
        const deleted = await storage.deleteTask(id);

        if (!deleted) {
          return res.status(404).json({ message: "Task not found" });
        }

        // Log task deletion
        await storage.createAuditLog({
          userId: req.user!.id,
          action: "delete",
          entityType: "task",
          entityId: id,
          oldValues: task
            ? {
                title: task.title,
                status: task.status,
                priority: task.priority,
              }
            : null,
        });

        res.json({ message: "Task deleted successfully" });
      } catch (error) {
        res.status(500).json({ message: "Failed to delete task" });
      }
    }
  );

  // Statistics route
  app.get("/api/statistics", authenticateToken, async (req, res) => {
    try {
      const stats = await storage.getStatistics();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch statistics" });
    }
  });

  // Search routes
  app.get("/api/search/clients", authenticateToken, async (req, res) => {
    try {
      const { query } = req.query;
      if (!query || typeof query !== "string") {
        return res.status(400).json({ message: "Search query required" });
      }

      const clients = await storage.searchClients(query);
      res.json(clients);
    } catch (error) {
      res.status(500).json({ message: "Search failed" });
    }
  });

  app.get("/api/search/cases", authenticateToken, async (req, res) => {
    try {
      const { query } = req.query;
      if (!query || typeof query !== "string") {
        return res.status(400).json({ message: "Search query required" });
      }

      const cases = await storage.searchCases(query);
      res.json(cases);
    } catch (error) {
      res.status(500).json({ message: "Search failed" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
