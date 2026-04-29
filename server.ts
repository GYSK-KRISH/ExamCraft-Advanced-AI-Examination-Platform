import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { PrismaClient } from "@prisma/client";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const prisma = new PrismaClient();

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
    },
  });

  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/exams", async (req, res) => {
    try {
      const exams = await prisma.exam.findMany({
        include: { _count: { select: { questions: true } } }
      });
      res.json(exams);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch exams" });
    }
  });

  app.get("/api/exams/:id", async (req, res) => {
    try {
      const exam = await prisma.exam.findUnique({
        where: { id: req.params.id },
        include: { questions: true }
      });
      res.json(exam);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch exam" });
    }
  });

  app.post("/api/attempts", async (req, res) => {
    const { userId, examId } = req.body;
    try {
      const attempt = await prisma.attempt.create({
        data: {
          userId,
          examId,
          score: 0,
        }
      });
      res.json(attempt);
    } catch (error) {
      res.status(500).json({ error: "Failed to start attempt" });
    }
  });

  app.post("/api/attempts/:id/submit", async (req, res) => {
    const { responses, score } = req.body;
    try {
      const attempt = await prisma.attempt.update({
        where: { id: req.params.id },
        data: {
          score,
          endTime: new Date(),
          responses: {
            create: responses
          }
        }
      });
      res.json(attempt);
    } catch (error) {
      res.status(500).json({ error: "Failed to submit attempt" });
    }
  });

  app.get("/api/user/:userId/analytics", async (req, res) => {
    try {
      const analytics = await prisma.analytics.findUnique({
        where: { userId: req.params.userId }
      });
      res.json(analytics);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch analytics" });
    }
  });

  // Socket.io Logic
  io.on("connection", (socket) => {
    console.log("A user connected:", socket.id);
    
    socket.on("join-exam", (examId) => {
      socket.join(`exam-${examId}`);
      console.log(`User ${socket.id} joined exam ${examId}`);
    });

    socket.on("disconnect", () => {
      console.log("User disconnected");
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`ExamCraft server running on http://localhost:${PORT}`);
  });
}

startServer();
