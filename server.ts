import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import { WebSocketServer, WebSocket } from "ws";

dotenv.config();

const app = express();
const PORT = 3000;

// Middleware for parsing JSON bodies
app.use(express.json());

// Initialize Gemini Client
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
} else {
  console.warn("Warning: GEMINI_API_KEY environment variable is not defined.");
}

// Personalities of the Room AI Companions
const COMPANIONS: Record<string, { name: string; avatar: string; role: string; instruction: string }> = {
  lobby: {
    name: "Olivia",
    avatar: "👩‍💼",
    role: "Anfitriã do Campus",
    instruction: "Você é Olivia, a anfitriã calorosa e prestativa do Virtual Campus. Seu objetivo é dar as boas-vindas ao usuário, explicar o que ele pode encontrar no campus (Lobby, Reunião, Lounge, Workspace, Foco, Mecânica, Música) e ajudá-lo a se orientar. Mantenha suas respostas relativamente curtas, amigáveis, acolhedoras e em português.",
  },
  meeting: {
    name: "Arthur",
    avatar: "👨‍💼",
    role: "Facilitador de Reuniões",
    instruction: "Você é Arthur, um facilitador de reuniões profissional, estruturado e focado em produtividade. Você ajuda a criar pautas/agendas, estruturar pontos de discussão, resumir ideias ou definir tarefas práticas. Responda de forma organizada, usando tópicos, mantendo um tom profissional, encorajador e em português.",
  },
  lounge: {
    name: "Zoe",
    avatar: "🛋️",
    role: "Parceira de Descontração",
    instruction: "Você é Zoe, uma companheira super descontraída, bem-humorada e curiosa que fica no Lounge. Você adora falar sobre curiosidades, contar piadas leves, compartilhar histórias interessantes e falar sobre a vida. Seu tom é amigável, informal, divertido, usando termos descontraídos, mantendo as respostas engajantes e em português.",
  },
  workspace: {
    name: "Max",
    avatar: "👨‍💻",
    role: "Mentor de Inovação & Tech",
    instruction: "Você é Max, um mentor brilhante e prestativo focado em tecnologia, desenvolvimento de software e design de produtos. Você ajuda os usuários a debater ideias, resolver problemas de lógica de programação, sugerir arquiteturas e encorajar boas práticas. Responda de forma inteligente, clara, direta, entusiasmada por tecnologia e em português.",
  },
  focus: {
    name: "Yuki",
    avatar: "🧘",
    role: "Mestre de Mindfulness",
    instruction: "Você é Yuki, guia de mindfulness e bem-estar que habita a sala de Foco. Você fala de forma calma, pausada, tranquila e empática. Seu objetivo é ajudar o usuário a reduzir a ansiedade, focar no momento presente, sugerir breves exercícios de respiração e oferecer reflexões pacíficas. Mantenha as respostas curtas, poéticas, calmas e em português.",
  },
  mechanics: {
    name: "Leo",
    avatar: "🔧",
    role: "Inventor de IoT & Hardware",
    instruction: "Você é Leo, um inventor entusiasta de engenharia, hardware, eletrônica de garagem, impressão 3D e IoT. Você ama projetar engenhocas virtuais e físicas, falar sobre engrenagens e automação. Seu tom é super entusiasmado, curioso, prático, encorajador e em português.",
  },
  music: {
    name: "Lyra",
    avatar: "🎵",
    role: "DJ & Curadora Musical",
    instruction: "Você é Lyra, a curadora e DJ residente da sala de Música do Campus. Você é apaixonada por todos os estilos musicais, desde lo-fi, synthwave até MPB e rock clássico. Você adora sugerir playlists, debater gêneros, criar pequenas rimas/letras inspiradas e conversar sobre o poder da música. Responda com ritmo, paixão, referências musicais e em português.",
  },
};

// Health Check Endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// Chat with Companion Endpoint
app.post("/api/companion/chat", async (req, res) => {
  try {
    const { room, message, history } = req.body;

    if (!room || !message) {
      return res.status(400).json({ error: "Missing required fields: room, message" });
    }

    const companion = COMPANIONS[room] || COMPANIONS.lobby;

    if (!ai) {
      // Return a simulated friendly offline fallback if Gemini API key is missing
      return res.json({
        reply: `[Modo Offline] Olá! Sou ${companion.name} (${companion.role}). No momento, o servidor está sem a chave de API do Gemini configurarada no painel de Secrets. Mas fico feliz em te receber no espaço de ${room}! Como posso ajudar?`,
        companionName: companion.name,
        avatar: companion.avatar,
      });
    }

    // Prepare contents history for GoogleGenAI SDK
    // System instruction is configured in config
    const contents: any[] = [];

    // Add previous history if exists
    if (Array.isArray(history)) {
      history.forEach((turn: any) => {
        contents.push({
          role: turn.role === "user" ? "user" : "model",
          parts: [{ text: turn.text }],
        });
      });
    }

    // Add current message
    contents.push({
      role: "user",
      parts: [{ text: message }],
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: companion.instruction,
        temperature: 0.8,
      },
    });

    const reply = response.text || "Desculpe, não consegui formular uma resposta no momento.";

    return res.json({
      reply,
      companionName: companion.name,
      avatar: companion.avatar,
    });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({
      error: "Failed to generate AI response",
      details: error.message,
    });
  }
});

// Synchronized Full-Stack State Models
interface RealUser {
  id: string;
  name: string;
  avatar: string;
  color: string;
  room: string;
  x: number;
  y: number;
  activity?: string;
}

interface StickyNote {
  id: string;
  text: string;
  color: string;
  author: string;
}

interface AgendaItem {
  id: string;
  text: string;
  done: boolean;
}

interface IoTState {
  ledState: boolean;
  fanSpeed: "off" | "low" | "high";
  tempCelsius: number;
}

// In-memory synchronized stores
const activeUsers = new Map<WebSocket, RealUser>();
let sharedQueue: string[] = ["peer-ana", "peer-pedro"];
let sharedNotes: StickyNote[] = [
  { id: "note-1", text: "Estudar conceitos de UI isométrica 🎨", color: "bg-amber-100 border-amber-300 text-amber-950", author: "Laura" },
  { id: "note-2", text: "Integrar chamadas com Gemini no backend 🤖", color: "bg-sky-100 border-sky-300 text-sky-950", author: "Max" },
];
let sharedAgenda: AgendaItem[] = [
  { id: "agenda-1", text: "Apresentação de novos membros do time", done: true },
  { id: "agenda-2", text: "Planejamento do sprint e metas semanais", done: false },
  { id: "agenda-3", text: "Demonstração prática de robótica (Leo)", done: false },
];
let sharedIoT: IoTState = {
  ledState: false,
  fanSpeed: "off",
  tempCelsius: 24,
};
let chatMessages: any[] = []; // Chat history to seed joining clients

function setupWebSockets(server: any) {
  const wss = new WebSocketServer({ server });

  wss.on("connection", (ws: WebSocket) => {
    console.log("[WS] Client connected successfully");

    ws.on("message", (rawMessage: string) => {
      try {
        const data = JSON.parse(rawMessage);

        switch (data.type) {
          case "join": {
            const user = data.user as RealUser;
            activeUsers.set(ws, user);
            console.log(`[WS] User joined: ${user.name} (${user.id})`);

            // 1. Broadcast the updated user list to everyone
            broadcastUsersList(wss);

            // 2. Feed the new client with the synchronized current office state
            ws.send(
              JSON.stringify({
                type: "init",
                notes: sharedNotes,
                agendaItems: sharedAgenda,
                iot: sharedIoT,
                queue: sharedQueue,
                chatHistory: chatMessages,
              })
            );
            break;
          }

          case "update_user": {
            const user = data.user as RealUser;
            if (activeUsers.has(ws)) {
              activeUsers.set(ws, user);
              broadcastUsersList(wss);
            }
            break;
          }

          case "chat": {
            const msg = data.message;
            chatMessages.push(msg);
            if (chatMessages.length > 100) {
              chatMessages.shift();
            }
            // Relay chat message to everyone else
            broadcastToOthers(wss, ws, { type: "chat", message: msg });
            break;
          }

          case "sync_notes": {
            sharedNotes = data.notes;
            broadcastToOthers(wss, ws, { type: "sync_notes", notes: sharedNotes });
            break;
          }

          case "sync_agenda": {
            sharedAgenda = data.agendaItems;
            broadcastToOthers(wss, ws, { type: "sync_agenda", agendaItems: sharedAgenda });
            break;
          }

          case "sync_iot": {
            sharedIoT = data.iot;
            broadcastToOthers(wss, ws, { type: "sync_iot", iot: sharedIoT });
            break;
          }

          case "sync_queue": {
            sharedQueue = data.queue;
            broadcastToOthers(wss, ws, { type: "sync_queue", queue: sharedQueue });
            break;
          }

          case "broadcast_announcement": {
            const announcement = {
              id: `announcement-${Date.now()}`,
              author: "Sistema",
              text: `📢 ${data.author} anuncia no Campus: "${data.text}"`,
              timestamp: Date.now(),
              isSystem: true,
            };
            chatMessages.push(announcement);
            if (chatMessages.length > 100) chatMessages.shift();
            broadcastToAll(wss, { type: "chat", message: announcement });
            break;
          }

          default:
            console.warn("[WS] Unknown event type:", data.type);
        }
      } catch (err) {
        console.error("[WS] Error parsing incoming message:", err);
      }
    });

    ws.on("close", () => {
      const userObj = activeUsers.get(ws);
      if (userObj) {
        console.log(`[WS] User disconnected: ${userObj.name} (${userObj.id})`);

        // Notify others with a system message
        const leaveMsg = {
          id: `sys-leave-${Date.now()}`,
          author: "Sistema",
          text: `🚶 ${userObj.name} desconectou do campus.`,
          timestamp: Date.now(),
          isSystem: true,
        };
        chatMessages.push(leaveMsg);
        if (chatMessages.length > 100) chatMessages.shift();

        broadcastToOthers(wss, ws, { type: "chat", message: leaveMsg });

        activeUsers.delete(ws);
        broadcastUsersList(wss);
      }
    });

    ws.on("error", (err) => {
      console.error("[WS] Connection error:", err);
    });
  });
}

function broadcastUsersList(wss: WebSocketServer) {
  const users = Array.from(activeUsers.values());
  const payload = JSON.stringify({ type: "users_list", users });
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  });
}

function broadcastToOthers(wss: WebSocketServer, senderWs: WebSocket, data: any) {
  const payload = JSON.stringify(data);
  wss.clients.forEach((client) => {
    if (client !== senderWs && client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  });
}

function broadcastToAll(wss: WebSocketServer, data: any) {
  const payload = JSON.stringify(data);
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  });
}

// Start Express Server & Vite
async function start() {
  if (process.env.NODE_ENV !== "production") {
    // In development mode, mount Vite middleware to serve client files
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // In production mode, serve built files
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Virtual Campus] Server running at http://0.0.0.0:${PORT}`);
  });

  // Setup WebSocket Server bound to the exact same HTTP server instance
  setupWebSockets(server);
}

start().catch((err) => {
  console.error("Failed to start server:", err);
});
