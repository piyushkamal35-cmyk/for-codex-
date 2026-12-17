import express, { NextFunction, Request, Response } from "express";
import fs from "fs";
import path from "path";
import { setupWebSocketServer } from "./server/liveWebSocket";
import learningRoutes from "./server/routes/learningRoutes";
import roleplayRoutes from "./server/routes/roleplayRoutes";
import ttsRoutes from "./server/routes/ttsRoutes";
import vocabBotRoutes from "./server/routes/vocabBotRoutes";
import vocabularyRoutes from "./server/routes/vocabularyRoutes";

const app = express();

app.use(express.json({ limit: "50mb" }));

app.get(["/api/health", "/health"], (_req: Request, res: Response): void => {
  res.json({ status: "ok" });
});

const routes = [vocabularyRoutes, learningRoutes, ttsRoutes, roleplayRoutes, vocabBotRoutes];
routes.forEach((route) => app.use(["/api", "/"], route));

if (!process.env.VERCEL) {
  const distPath = path.join(process.cwd(), "dist");
  const distIndexPath = path.join(distPath, "index.html");
  const isBundled =
    typeof __filename !== "undefined" &&
    (__filename.endsWith("server.cjs") || __filename.includes("dist"));
  const isStart = process.env.npm_lifecycle_event === "start";
  const isProduction =
    (isBundled || isStart || process.env.NODE_ENV === "production") &&
    fs.existsSync(distIndexPath);
  const PORT = isProduction ? Number(process.env.PORT) || 8080 : 3000;

  const startServer = (): void => {
    const server = app.listen(PORT, "0.0.0.0", () => {
      console.log(
        `Server running in ${isProduction ? "production" : "dev"} on http://0.0.0.0:${PORT}`
      );
    });
    setupWebSocketServer(server);
  };

  if (isProduction) {
    app.use(express.static(distPath));
    app.use((req: Request, res: Response, next: NextFunction): void => {
      if (req.method === "GET" && !req.path.startsWith("/api")) {
        res.sendFile(distIndexPath);
        return;
      }
      next();
    });
    startServer();
  } else {
    const attachViteAndStart = async (): Promise<void> => {
      try {
        const viteModule = await import("vite");
        const vite = await viteModule.createServer({
          server: { middlewareMode: true },
          appType: "spa",
        });
        app.use(vite.middlewares);
        startServer();
      } catch (err: unknown) {
        console.error("Failed to start Vite:", err);
      }
    };
    void attachViteAndStart();
  }
}

export default app;
