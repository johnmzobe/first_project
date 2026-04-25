import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import cors from "cors";
import axios from "axios";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // API Routes
  app.post("/api/extract", async (req, res) => {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: "URL is required" });

    try {
      // For this learning implementation, we'll simulate metadata extraction.
      // In a production app, you'd use libraries like yt-dlp or specific platform scrapers.
      const isVideo = !url.toLowerCase().endsWith(".pdf") && !url.toLowerCase().includes("ebook");
      const title = url.split("/").pop()?.split("?")[0] || "Unknown File";
      
      // Simulate different platforms
      let type = "website";
      if (url.includes("youtube.com") || url.includes("youtu.be")) type = "youtube";
      else if (url.includes("tiktok.com")) type = "tiktok";
      else if (url.includes("instagram.com")) type = "instagram";
      else if (url.includes("facebook.com")) type = "facebook";

      res.json({
        id: Math.random().toString(36).substring(7),
        title: title.length > 50 ? title.substring(0, 50) + "..." : title,
        url,
        thumbnail: isVideo ? `https://picsum.photos/seed/${Math.random()}/320/180` : "https://cdn-icons-png.flaticon.com/512/337/337946.png",
        duration: isVideo ? "3:45" : null,
        size: Math.floor(Math.random() * 50) + 1 + " MB",
        type: isVideo ? "video" : "document",
        platform: type,
        resolutions: isVideo ? ["1080p", "720p", "480p", "MP3"] : []
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to extract metadata" });
    }
  });

  // Proxy download to bypass CORS for client-side fetching if needed
  app.get("/api/download-proxy", async (req, res) => {
    const { url } = req.query;
    if (!url) return res.status(400).send("URL required");
    
    // In a real app, we would stream the content from the source
    // For this prototype, we'll redirect or send a mock file
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="downloaded_file"`);
    res.send("This is a simulated download stream. In a real environment, this would be the actual file binary.");
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
