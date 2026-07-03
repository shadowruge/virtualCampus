import React, { useState, useEffect, useRef } from "react";
import { User, Message, Room, StickyNote } from "./types";
import { ROOMS, RADIO_STATIONS } from "./data";
import AvatarPicker from "./components/AvatarPicker";
import CampusMap, { INTERACTIVE_PROPS } from "./components/CampusMap";
import ChatPanel from "./components/ChatPanel";
import FocusBubble from "./components/FocusBubble";
import WorkspaceNotes from "./components/WorkspaceNotes";
import MusicVisualizer from "./components/MusicVisualizer";
import CompanionChatModal from "./components/CompanionChatModal";

// Interactive Gather.town components
import SpatialWebcams from "./components/SpatialWebcams";
import WhiteboardCanvas from "./components/WhiteboardCanvas";
import RetroArcade from "./components/RetroArcade";
import DJDeck from "./components/DJDeck";
import ScreenShareTV from "./components/ScreenShareTV";
import RoomEnvironmentView from "./components/RoomEnvironmentView";

// Initial system messages
const INITIAL_MESSAGES: Message[] = [
  {
    id: "welcome-1",
    author: "Sistema",
    text: "Bem-vindo ao Virtual Campus! Explore as salas, interaja com os companheiros de IA e sintonize uma boa rádio para trabalhar.",
    timestamp: Date.now(),
    isSystem: true,
  },
];

// Initial simulated peers
const INITIAL_PEERS: User[] = [
  { id: "peer-ana", name: "Ana 🦊", avatar: "🦊", color: "bg-orange-500", room: "lobby", x: 28, y: 32, isSimulated: true, activity: "Socializando" },
  { id: "peer-carlos", name: "Carlos 👨‍💼", avatar: "👨‍💼", color: "bg-sky-500", room: "meeting", x: 53, y: 15, isSimulated: true, activity: "Anotando ata" },
  { id: "peer-laura", name: "Laura 👩‍💻", avatar: "👩‍💻", color: "bg-pink-500", room: "workspace", x: 38, y: 52, isSimulated: true, activity: "Refatorando" },
  { id: "peer-pedro", name: "Pedro 🦁", avatar: "🦁", color: "bg-amber-500", room: "lounge", x: 72, y: 28, isSimulated: true, activity: "Lanchando" },
];

export default function App() {
  // Navigation & User Screen State
  const [screen, setScreen] = useState<"picker" | "campus">("picker");
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // Interactive States
  const [currentRoomId, setCurrentRoomId] = useState("lobby");
  const [leftViewMode, setLeftViewMode] = useState<"map" | "environment">("map");
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [peers, setPeers] = useState<User[]>(INITIAL_PEERS);
  const [queue, setQueue] = useState<string[]>(["peer-ana", "peer-pedro"]);
  const [notes, setNotes] = useState<StickyNote[]>([
    { id: "note-1", text: "Estudar conceitos de UI isométrica 🎨", color: "bg-amber-100 border-amber-300 text-amber-950", author: "Laura" },
    { id: "note-2", text: "Integrar chamadas com Gemini no backend 🤖", color: "bg-sky-100 border-sky-300 text-sky-950", author: "Max" },
  ]);

  // WebSocket Real-Time Synchronization State & References
  const socketRef = useRef<WebSocket | null>(null);
  const [realPeers, setRealPeers] = useState<User[]>([]);
  const allPeers = [...peers, ...realPeers];

  // Helper to sync IoT state to WebSocket
  const syncIotToSocket = (led: boolean, fan: "off" | "low" | "high", temp: number) => {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(
        JSON.stringify({
          type: "sync_iot",
          iot: { ledState: led, fanSpeed: fan, tempCelsius: temp },
        })
      );
    }
  };

  // Setup WebSocket connection
  useEffect(() => {
    if (screen !== "campus" || !currentUser) return;

    const wsProtocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${wsProtocol}//${window.location.host}`;

    console.log("[WS Client] Connecting to:", wsUrl);
    const socket = new WebSocket(wsUrl);
    socketRef.current = socket;

    socket.onopen = () => {
      console.log("[WS Client] Connected successfully!");
      socket.send(
        JSON.stringify({
          type: "join",
          user: currentUser,
        })
      );
    };

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        switch (data.type) {
          case "init": {
            if (data.notes) setNotes(data.notes);
            if (data.agendaItems) setAgendaItems(data.agendaItems);
            if (data.iot) {
              setLedState(data.iot.ledState);
              setFanSpeed(data.iot.fanSpeed);
              setTempCelsius(data.iot.tempCelsius);
            }
            if (data.queue) setQueue(data.queue);
            if (data.chatHistory && data.chatHistory.length > 0) {
              setMessages((prev) => {
                const welcome = prev.filter((m) => m.id.startsWith("welcome"));
                const historyMap = new Map();
                data.chatHistory.forEach((m: any) => {
                  const processedMsg = { ...m, isOwn: m.author === currentUser.name };
                  historyMap.set(m.id, processedMsg);
                });
                return [...welcome, ...Array.from(historyMap.values())];
              });
            }
            break;
          }

          case "users_list": {
            const list = data.users as User[];
            const others = list.filter((u) => u.id !== currentUser.id);
            setRealPeers(others);
            break;
          }

          case "chat": {
            setMessages((prev) => {
              if (prev.some((m) => m.id === data.message.id)) return prev;
              const msg = { ...data.message, isOwn: data.message.author === currentUser.name };
              return [...prev, msg];
            });
            break;
          }

          case "sync_notes": {
            setNotes(data.notes);
            break;
          }

          case "sync_agenda": {
            setAgendaItems(data.agendaItems);
            break;
          }

          case "sync_iot": {
            setLedState(data.iot.ledState);
            setFanSpeed(data.iot.fanSpeed);
            setTempCelsius(data.iot.tempCelsius);
            break;
          }

          case "sync_queue": {
            setQueue(data.queue);
            break;
          }
        }
      } catch (err) {
        console.error("[WS Client] Error handling message:", err);
      }
    };

    socket.onclose = (event) => {
      console.log("[WS Client] Disconnected:", event.reason);
    };

    socket.onerror = (err) => {
      console.error("[WS Client] Socket error:", err);
    };

    return () => {
      console.log("[WS Client] Cleaning up connection");
      socket.close();
      socketRef.current = null;
    };
  }, [screen, currentUser?.id]);

  // Sync current user coordinates & metadata to WebSocket
  useEffect(() => {
    if (screen === "campus" && currentUser && socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(
        JSON.stringify({
          type: "update_user",
          user: currentUser,
        })
      );
    }
  }, [currentUser?.x, currentUser?.y, currentUser?.room, currentUser?.activity, screen]);

  // Audio Radio States
  const [isRadioPlaying, setIsRadioPlaying] = useState(false);
  const [selectedStationUrl, setSelectedStationUrl] = useState(RADIO_STATIONS[0].url);
  const [radioVolume, setRadioVolume] = useState(0.5);
  const [radioError, setRadioError] = useState("");
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Companion Chat Modal State
  const [companionRoomChat, setCompanionRoomChat] = useState<Room | null>(null);
  const [companionHistory, setCompanionHistory] = useState<{ role: "user" | "model"; text: string }[]>([]);
  const [companionIsTyping, setCompanionIsTyping] = useState(false);

  // Ghost Mode State
  const [ghostMode, setGhostMode] = useState(false);

  // Meeting Room list notes (Agenda)
  const [agendaItems, setAgendaItems] = useState<{ id: string; text: string; done: boolean }[]>([
    { id: "agenda-1", text: "Apresentação de novos membros do time", done: true },
    { id: "agenda-2", text: "Planejamento do sprint e metas semanais", done: false },
    { id: "agenda-3", text: "Demonstração prática de robótica (Leo)", done: false },
  ]);
  const [newAgendaText, setNewAgendaText] = useState("");

  // IoT Workbench (Mechanics Room) state
  const [ledState, setLedState] = useState(false);
  const [fanSpeed, setFanSpeed] = useState<"off" | "low" | "high">("off");
  const [tempCelsius, setTempCelsius] = useState(24);

  // Lounge Random interactive details
  const [loungeJoke, setLoungeJoke] = useState("");
  const [flipResult, setFlipResult] = useState<string | null>(null);

  // Active prop interactions & Broadcaster state
  const [activePropInteraction, setActivePropInteraction] = useState<string | null>(null);
  const [broadcastText, setBroadcastText] = useState("");

  // Handle Radio setup and controls
  useEffect(() => {
    // Instantiate HTMLAudioElement safely
    audioRef.current = new Audio();
    audioRef.current.crossOrigin = "anonymous";

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
      }
    };
  }, []);

  // Handle station stream or fallback updates
  const toggleRadio = () => {
    if (!audioRef.current) return;

    if (isRadioPlaying) {
      audioRef.current.pause();
      setIsRadioPlaying(false);
      setRadioError("");
    } else {
      setRadioError("");
      audioRef.current.src = selectedStationUrl;
      audioRef.current.volume = radioVolume;
      
      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setIsRadioPlaying(true);
          })
          .catch((err) => {
            console.warn("Audio play blocked/failed. Trying fallback/proxy.", err);
            // Fallback proxy attempt
            const proxyUrl = `https://cors-anywhere.herokuapp.com/${selectedStationUrl}`;
            if (audioRef.current) {
              audioRef.current.src = proxyUrl;
              audioRef.current.play()
                .then(() => setIsRadioPlaying(true))
                .catch(() => {
                  setRadioError("Não foi possível reproduzir esta rádio devido a restrições de CORS. Tente outra estação!");
                  setIsRadioPlaying(false);
                });
            }
          });
      }
    }
  };

  const handleStationChange = (url: string) => {
    setSelectedStationUrl(url);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = url;
      if (isRadioPlaying) {
        audioRef.current.play()
          .then(() => setRadioError(""))
          .catch(() => {
            setIsRadioPlaying(false);
            setRadioError("Erro de conexão. Selecione outra estação.");
          });
      }
    }
  };

  const handleVolumeChange = (vol: number) => {
    setRadioVolume(vol);
    if (audioRef.current) {
      audioRef.current.volume = vol;
    }
  };

  // Queue / Fila de Espera managers
  const handleToggleQueue = () => {
    if (!currentUser) return;
    const isCurrentlyInQueue = queue.includes(currentUser.id);
    const timestamp = Date.now();
    const uniqueSuffix = Math.floor(Math.random() * 1000000);

    if (isCurrentlyInQueue) {
      // Leave queue
      const updatedQueue = queue.filter((id) => id !== currentUser.id);
      setQueue(updatedQueue);

      const sysMsg = {
        id: `queue-leave-${timestamp}-${uniqueSuffix}`,
        author: "Sistema",
        text: `🚶 ${currentUser.name} saiu da fila de espera virtual.`,
        timestamp,
        isSystem: true,
      };
      setMessages((prevMsg) => [...prevMsg, sysMsg]);

      if (socketRef.current?.readyState === WebSocket.OPEN) {
        socketRef.current.send(JSON.stringify({ type: "sync_queue", queue: updatedQueue }));
        socketRef.current.send(JSON.stringify({ type: "chat", message: sysMsg }));
      }
    } else {
      // Join queue (max 5 slots)
      if (queue.length >= 5) {
        setMessages((prevMsg) => [
          ...prevMsg,
          {
            id: `queue-full-${timestamp}-${uniqueSuffix}`,
            author: "Sistema",
            text: "⚠️ A fila de espera está cheia no momento! Tente novamente em instantes.",
            timestamp,
            isSystem: true,
          }
        ]);
        return;
      }

      const updatedQueue = [...queue, currentUser.id];
      setQueue(updatedQueue);

      const sysMsg = {
        id: `queue-join-${timestamp}-${uniqueSuffix}`,
        author: "Sistema",
        text: `🎫 ${currentUser.name} entrou na fila de espera virtual! Sua posição é #${updatedQueue.length}.`,
        timestamp,
        isSystem: true,
      };
      setMessages((prevMsg) => [...prevMsg, sysMsg]);

      if (socketRef.current?.readyState === WebSocket.OPEN) {
        socketRef.current.send(JSON.stringify({ type: "sync_queue", queue: updatedQueue }));
        socketRef.current.send(JSON.stringify({ type: "chat", message: sysMsg }));
      }
    }
  };

  const handleSimulatePeerJoinQueue = () => {
    // Find a simulated peer not currently in the queue
    const availablePeers = peers.filter((p) => !queue.includes(p.id));
    if (availablePeers.length === 0) return;
    const randomPeer = availablePeers[Math.floor(Math.random() * availablePeers.length)];
    const timestamp = Date.now();
    const uniqueSuffix = Math.floor(Math.random() * 1000000);

    const updatedQueue = [...queue, randomPeer.id];
    if (updatedQueue.length > 5) return;

    setQueue(updatedQueue);

    const sysMsg = {
      id: `queue-join-${timestamp}-${uniqueSuffix}`,
      author: "Sistema",
      text: `🎫 ${randomPeer.name} entrou na fila de espera virtual.`,
      timestamp,
      isSystem: true,
    };
    setMessages((prevMsg) => [...prevMsg, sysMsg]);

    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({ type: "sync_queue", queue: updatedQueue }));
      socketRef.current.send(JSON.stringify({ type: "chat", message: sysMsg }));
    }
  };

  const handleCallNextInQueue = () => {
    if (queue.length === 0) return;
    const nextUserId = queue[0];
    const nextUser = nextUserId === currentUser?.id ? currentUser : allPeers.find((p) => p.id === nextUserId);
    const timestamp = Date.now();
    const uniqueSuffix = Math.floor(Math.random() * 1000000);

    const updatedQueue = queue.slice(1);
    setQueue(updatedQueue);

    if (nextUser) {
      const sysMsg = {
        id: `queue-call-${timestamp}-${uniqueSuffix}`,
        author: "Sistema",
        text: `🔊 Atenção! ${nextUser.name} foi chamado(a) para atendimento/reunião!`,
        timestamp: Date.now(),
        isSystem: true,
      };
      setMessages((prevMsg) => [...prevMsg, sysMsg]);

      if (socketRef.current?.readyState === WebSocket.OPEN) {
        socketRef.current.send(JSON.stringify({ type: "sync_queue", queue: updatedQueue }));
        socketRef.current.send(JSON.stringify({ type: "chat", message: sysMsg }));
      }
    }
  };

  // Simulating random peer actions (moving room, talking)
  useEffect(() => {
    if (screen !== "campus") return;

    const peerMovementTimer = setInterval(() => {
      setPeers((prevPeers) => {
        return prevPeers.map((p) => {
          // 25% chance of moving to another room
          if (Math.random() < 0.25) {
            const randomRoom = ROOMS[Math.floor(Math.random() * ROOMS.length)];
            const offsetDist = 5;
            // Generate offset coordinates around room coordinates so they don't stack perfectly
            const px = randomRoom.x + (Math.random() * offsetDist - offsetDist / 2);
            const py = randomRoom.y + (Math.random() * offsetDist - offsetDist / 2);

            // Set dynamic activities based on room
            let activity = "Focando";
            if (randomRoom.id === "lobby") activity = "Sintonizando rádio";
            if (randomRoom.id === "meeting") activity = "Alinhando pontos";
            if (randomRoom.id === "lounge") activity = "Relaxando no sofá";
            if (randomRoom.id === "workspace") activity = "Escrevendo código";
            if (randomRoom.id === "focus") activity = "Meditando";
            if (randomRoom.id === "mechanics") activity = "Estudando esquemáticos";
            if (randomRoom.id === "music") activity = "Ouvindo lofi";

            return {
              ...p,
              room: randomRoom.id,
              x: Math.round(px),
              y: Math.round(py),
              activity,
            };
          }
          return p;
        });
      });
    }, 12000);

    const peerChatTimer = setInterval(() => {
      // 30% chance of a random peer talking in chat
      if (Math.random() < 0.3) {
        const randomPeer = peers[Math.floor(Math.random() * peers.length)];
        const peerRoom = ROOMS.find((r) => r.id === randomPeer.room);

        const peerPhrases: Record<string, string[]> = {
          lobby: [
            "Olá pessoal! Que campus legal 🏛️",
            "Quem aí está ouvindo a rádio SomaFM? É muito boa!",
            "Adorei as cores deste lobby virtual.",
          ],
          meeting: [
            "Anotando os pontos importantes da pauta na lousa 📝",
            "Arthur, o que acha de definirmos a entrega para sexta?",
            "Reunião de alinhamento super produtiva de hoje.",
          ],
          lounge: [
            "Alguém aceita um café virtual? ☕",
            "Zoe me contou uma curiosidade fantástica agora há pouco!",
            "Muito bom relaxar um pouco depois de codar.",
          ],
          workspace: [
            "Coloquei uma nota no mural sobre a arquitetura do projeto. Podem olhar?",
            "Max me deu uma dica genial de refatoração de código!",
            "Focada resolvendo esse bug cabuloso 👾",
          ],
          focus: [
            "Essa bolha de respiração realmente acalma a mente...",
            "Yuki é um mestre incrível de mindfulness.",
            "Shh... Mantendo o silêncio e o foco aqui 🎯",
          ],
          mechanics: [
            "Leo, como faço para programar esse relé de IoT no Node.js?",
            "A oficina de mecânica virtual está fantástica!",
            "Acendi um LED virtual aqui no simulador!",
          ],
          music: [
            "Que visualizador de áudio incrível! Sintonizem o som 🎵",
            "Lyra, toca um rock clássico!",
            "Lofi hip hop é o melhor gênero para programar.",
          ],
        };

        const roomId = randomPeer.room;
        const phraseList = peerPhrases[roomId] || ["Olá!"];
        const phrase = phraseList[Math.floor(Math.random() * phraseList.length)];

        setMessages((prev) => [
          ...prev,
          {
            id: `peer-msg-${Date.now()}`,
            author: randomPeer.name,
            avatar: randomPeer.avatar,
            text: phrase,
            timestamp: Date.now(),
            room: roomId,
          },
        ]);
      }
    }, 18000);

    return () => {
      clearInterval(peerMovementTimer);
      clearInterval(peerChatTimer);
    };
  }, [screen, peers]);

  // Handle entering the virtual campus
  const handleEnterCampus = (name: string, avatar: string, color: string) => {
    const userObj: User = {
      id: `user-${Date.now()}`,
      name,
      avatar,
      color,
      room: "lobby",
      x: 35,
      y: 35,
    };

    setCurrentUser(userObj);
    setScreen("campus");

    // Welcome system message
    setMessages((prev) => [
      ...prev,
      {
        id: `sys-enter-${Date.now()}`,
        author: "Sistema",
        text: `${name} entrou no campus virtual! Clique no mapa ou selecione uma sala para navegar.`,
        timestamp: Date.now(),
        isSystem: true,
      },
    ]);
  };

  // Keyboard movement (Arrow keys & WASD keys)
  useEffect(() => {
    if (screen !== "campus" || !currentUser) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore keydown if user is typing in an input, textarea, or any editable element
      const target = e.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable ||
        target.closest("input") ||
        target.closest("textarea")
      ) {
        return;
      }

      let dx = 0;
      let dy = 0;
      const step = 3; // Movement step percentage

      switch (e.key) {
        case "ArrowLeft":
        case "a":
        case "A":
          dx = -step;
          break;
        case "ArrowRight":
        case "d":
        case "D":
          dx = step;
          break;
        case "ArrowUp":
        case "w":
        case "W":
          dy = -step;
          break;
        case "ArrowDown":
        case "s":
        case "S":
          dy = step;
          break;
        default:
          return; // Ignore other keys
      }

      // Prevent default browser scrolling when using arrow keys or WASD for moving
      e.preventDefault();

      setCurrentUser((prev) => {
        if (!prev) return null;
        const newX = Math.max(5, Math.min(95, prev.x + dx));
        const newY = Math.max(10, Math.min(90, prev.y + dy));

        // If inside a room, allow free walking inside without triggering room-switching
        if (prev.room !== "campus") {
          return { ...prev, x: newX, y: newY };
        }

        // If outside (on campus), check proximity for automatic room entry
        const proximityThreshold = 14;
        let enteredRoomId: string | null = null;
        for (const room of ROOMS) {
          const dist = Math.sqrt(Math.pow(room.x - newX, 2) + Math.pow(room.y - newY, 2));
          if (dist < proximityThreshold) {
            enteredRoomId = room.id;
            break;
          }
        }

        if (enteredRoomId) {
          // Trigger room transition after state returns
          setTimeout(() => handleRoomSelect(enteredRoomId!), 0);
        }

        return { ...prev, x: newX, y: newY };
      });
    };

    window.addEventListener("keydown", handleKeyDown, { passive: false });
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [screen, currentUser?.room, currentUser?.id]); // Re-register when screen or room changes

  // Navigating to rooms
  const handleRoomSelect = (roomId: string) => {
    if (!currentUser) return;

    // Reset active object interactions on transit
    setActivePropInteraction(null);
    setLeftViewMode("environment");

    if (roomId === "campus") {
      const lastRoomId = currentUser.room;
      let exitX = 25;
      let exitY = 38; // Default outside lobby door

      if (lastRoomId === "meeting") { exitX = 50; exitY = 33; }
      else if (lastRoomId === "lounge") { exitX = 75; exitY = 38; }
      else if (lastRoomId === "workspace") { exitX = 35; exitY = 43; }
      else if (lastRoomId === "focus") { exitX = 65; exitY = 43; }
      else if (lastRoomId === "mechanics") { exitX = 28; exitY = 45; }
      else if (lastRoomId === "music") { exitX = 72; exitY = 45; }

      setCurrentRoomId("campus");
      setCurrentUser((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          room: "campus",
          x: exitX,
          y: exitY,
        };
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `sys-exit-${Date.now()}`,
          author: "Sistema",
          text: `${currentUser.name} saiu para os corredores do campus.`,
          timestamp: Date.now(),
          isSystem: true,
        },
      ]);
      return;
    }

    const targetRoom = ROOMS.find((r) => r.id === roomId);
    if (targetRoom) {
      setCurrentRoomId(roomId);
      setCurrentUser((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          room: roomId,
          // When entering a room, place them at the bottom doorway (x: 50, y: 80) inside the room interior
          x: 50,
          y: 80,
        };
      });

      // System message about movement
      setMessages((prev) => [
        ...prev,
        {
          id: `sys-move-${Date.now()}`,
          author: "Sistema",
          text: `${currentUser.name} entrou no ambiente: ${targetRoom.name}.`,
          timestamp: Date.now(),
          isSystem: true,
        },
      ]);
    }
  };

  // Map Click (Manual walking/positioning)
  const handleMapClick = (x: number, y: number) => {
    if (!currentUser) return;

    // If inside a room, allow free walking inside without exiting
    if (currentUser.room !== "campus") {
      setCurrentUser((prev) => {
        if (!prev) return null;
        return { ...prev, x, y };
      });
      return;
    }

    setCurrentUser((prev) => {
      if (!prev) return null;
      return { ...prev, x, y };
    });

    // Check if close to any room node to trigger automatic room entry
    const proximityThreshold = 14; // within 14% distance
    let foundRoom = false;

    for (const room of ROOMS) {
      const dist = Math.sqrt(Math.pow(room.x - x, 2) + Math.pow(room.y - y, 2));
      if (dist < proximityThreshold) {
        handleRoomSelect(room.id);
        foundRoom = true;
        break;
      }
    }

    if (!foundRoom) {
      // Just normal walking message
      if (!ghostMode) {
        setMessages((prev) => [
          ...prev,
          {
            id: `sys-walk-${Date.now()}`,
            author: "Sistema",
            text: `${currentUser.name} caminhou para as coordenadas (${x}, ${y}) no campus.`,
            timestamp: Date.now(),
            isSystem: true,
          },
        ]);
      }
    }
  };

  // Global Chat Sending
  const handleSendMessage = (text: string) => {
    if (!currentUser) return;

    // Append message
    const newMsg: Message = {
      id: `user-msg-${Date.now()}`,
      author: currentUser.name,
      avatar: currentUser.avatar,
      text,
      timestamp: Date.now(),
      isOwn: true,
      room: currentRoomId,
    };

    setMessages((prev) => [...prev, newMsg]);

    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({
        type: "chat",
        message: newMsg
      }));
    }

    // Simple auto-reply simulations if users talk directly to room bots in global chat
    const activeRoom = ROOMS.find((r) => r.id === currentRoomId);
    if (activeRoom && text.toLowerCase().includes(activeRoom.companionName.toLowerCase())) {
      setMessages((prev) => [
        ...prev,
        {
          id: `companion-whisper-${Date.now()}`,
          author: `${activeRoom.companionName} (${activeRoom.companionRole})`,
          avatar: activeRoom.companionAvatar,
          text: `Olá! Vi que você me mencionou no chat público. Se quiser conversar um-a-um comigo, clique no meu avatar holográfico logo acima do card de sala no mapa! 😉`,
          timestamp: Date.now(),
          room: currentRoomId,
          isPrivate: true,
        },
      ]);
    }
  };

  // Open Companion dialog modal
  const handleOpenCompanionChat = (room: Room) => {
    setCompanionRoomChat(room);
    // Clear history or preserve it (let's preserve but initialize if empty)
    setCompanionHistory([]);
  };

  // Close Companion Chat
  const handleCloseCompanionChat = () => {
    setCompanionRoomChat(null);
    setCompanionHistory([]);
  };

  // Ask AI companion through Express proxy (GoogleGenAI SDK)
  const handleAskCompanion = async (text: string) => {
    if (!companionRoomChat) return;

    // Append user turn to local modal conversation
    setCompanionHistory((prev) => [...prev, { role: "user", text }]);
    setCompanionIsTyping(true);

    try {
      const response = await fetch("/api/companion/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          room: companionRoomChat.id,
          message: text,
          history: companionHistory,
        }),
      });

      const data = await response.json();
      if (response.ok && data.reply) {
        setCompanionHistory((prev) => [...prev, { role: "model", text: data.reply }]);
        
        // Also append it in private to room chat for visibility!
        setMessages((prev) => [
          ...prev,
          {
            id: `companion-reply-${Date.now()}`,
            author: `${companionRoomChat.companionName} (${companionRoomChat.companionRole})`,
            avatar: companionRoomChat.companionAvatar,
            text: data.reply,
            timestamp: Date.now(),
            room: companionRoomChat.id,
            isPrivate: true,
          },
        ]);
      } else {
        throw new Error(data.error || "Internal Error");
      }
    } catch (err: any) {
      console.error("AI companion error:", err);
      setCompanionHistory((prev) => [
        ...prev,
        {
          role: "model",
          text: "Desculpe, tive uma oscilação na minha conexão holográfica. Pode tentar me perguntar novamente em alguns segundos? 📡",
        },
      ]);
    } finally {
      setCompanionIsTyping(false);
    }
  };

  // Sticky Note handlers
  const handleAddNote = (text: string, color: string) => {
    if (!currentUser) return;
    const newNote: StickyNote = {
      id: `note-${Date.now()}`,
      text,
      color,
      author: currentUser.name,
    };
    setNotes((prev) => {
      const updated = [...prev, newNote];
      if (socketRef.current?.readyState === WebSocket.OPEN) {
        socketRef.current.send(JSON.stringify({ type: "sync_notes", notes: updated }));
      }
      return updated;
    });
  };

  const handleDeleteNote = (id: string) => {
    setNotes((prev) => {
      const updated = prev.filter((n) => n.id !== id);
      if (socketRef.current?.readyState === WebSocket.OPEN) {
        socketRef.current.send(JSON.stringify({ type: "sync_notes", notes: updated }));
      }
      return updated;
    });
  };

  // Meeting Room item actions
  const handleToggleAgenda = (id: string) => {
    setAgendaItems((prev) => {
      const updated = prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item));
      if (socketRef.current?.readyState === WebSocket.OPEN) {
        socketRef.current.send(JSON.stringify({ type: "sync_agenda", agendaItems: updated }));
      }
      return updated;
    });
  };

  const handleAddAgenda = (e: React.FormEvent) => {
    e.preventDefault();
    if (newAgendaText.trim()) {
      const newAgendaItem = { id: `agenda-${Date.now()}`, text: newAgendaText.trim(), done: false };
      setAgendaItems((prev) => {
        const updated = [...prev, newAgendaItem];
        if (socketRef.current?.readyState === WebSocket.OPEN) {
          socketRef.current.send(JSON.stringify({ type: "sync_agenda", agendaItems: updated }));
        }
        return updated;
      });
      setNewAgendaText("");
    }
  };

  // Lounge Actions (Simulated Flip coin and jokes)
  const triggerFlipCoin = () => {
    setFlipResult("Girando...");
    setTimeout(() => {
      const result = Math.random() < 0.5 ? "CARA 🪙" : "COROA 👑";
      setFlipResult(result);
    }, 800);
  };

  const retrieveLoungeJoke = () => {
    const jokes = [
      "Por que os programadores gostam do modo escuro? Porque a luz atrai bugs! 🐛",
      "Qual é a comida favorita de um desenvolvedor? Bytes e microchips! 🍟",
      "O que um hardware disse para o software? 'Você sempre roda e eu faço todo o trabalho!' 🖥️",
      "Quantos programadores são necessários para trocar uma lâmpada? Nenhum, é problema de hardware! 💡",
      "O que o robô fez no espelho? Auto-reflexão! 🤖",
    ];
    const joke = jokes[Math.floor(Math.random() * jokes.length)];
    setLoungeJoke(joke);
  };

  const handlePropClick = (propId: string) => {
    setActivePropInteraction(propId);
    
    // Auto shift user to the room the interactive prop resides in if different!
    const prop = INTERACTIVE_PROPS.find((p) => p.id === propId);
    if (prop) {
      if (prop.roomId !== currentRoomId) {
        handleRoomSelect(prop.roomId);
      }
    } else {
      // It's a custom room interior prop! Add a fun system message!
      if (!currentUser) return;
      let msgText = "";
      if (propId === "lobby_coffee") msgText = `☕ ${currentUser.name} pegou uma xícara de café virtual quentinho para recarregar as energias!`;
      else if (propId === "lobby_desk") msgText = `🛎️ ${currentUser.name} tocou o sininho da recepção! *Dling Dling!*`;
      else if (propId === "meeting_table") msgText = `🤝 ${currentUser.name} sentou-se à mesa redonda para debater com a equipe.`;
      else if (propId === "lounge_fireplace") msgText = `🔥 ${currentUser.name} está se aquecendo perto da lareira aconchegante.`;
      else if (propId === "lounge_sofa") msgText = `🛋️ ${currentUser.name} sentou-se no sofá macio para relaxar um pouco.`;
      else if (propId === "workspace_notes") msgText = `📌 ${currentUser.name} está revisando os post-its coloridos no mural de ideias do time.`;
      else if (propId === "workspace_pc") msgText = `💻 ${currentUser.name} abriu o editor de código e começou a digitar freneticamente! 🚀`;
      else if (propId === "focus_sakura") msgText = `🌸 ${currentUser.name} parou para contemplar a queda das pétalas de cerejeira em silêncio...`;
      else if (propId === "focus_tatami") msgText = `🧘 ${currentUser.name} sentou-se na almofada de meditação para respirar profundamente.`;
      else if (propId === "mechanics_tools") msgText = `🔧 ${currentUser.name} está organizando as chaves de fenda e protótipos de IoT.`;
      else if (propId === "mechanics_arm") msgText = `🤖 ${currentUser.name} acionou as garras articuladas do braço robótico de precisão!`;
      else if (propId === "music_vinyl") msgText = `📀 ${currentUser.name} colocou um novo disco de vinil clássico para girar no toca-discos vintage!`;
      else if (propId === "music_speakers") msgText = `🔊 ${currentUser.name} equalizou as super caixas acústicas! Sinta a pulsação dos graves!`;

      if (msgText) {
        setMessages((prev) => [
          ...prev,
          {
            id: `custom-prop-${Date.now()}`,
            author: "Sistema",
            text: msgText,
            timestamp: Date.now(),
            isSystem: true,
            room: currentRoomId,
          }
        ]);
      }
    }
  };

  const handleBroadcastSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !broadcastText.trim()) return;

    const newMsg = {
      id: `broadcast-${Date.now()}`,
      author: "📢 TRANSMISSÃO DO PÓDIO",
      avatar: "🎙️",
      text: `🚨 ANÚNCIO DE ${currentUser.name.toUpperCase()}: "${broadcastText.trim()}"`,
      timestamp: Date.now(),
      room: "global",
      isSystem: false,
    };

    setMessages((prev) => [...prev, newMsg]);

    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({
        type: "broadcast_announcement",
        text: broadcastText.trim(),
        author: currentUser.name
      }));
    }

    setBroadcastText("");
    setActivePropInteraction(null);
  };

  // Logout / exit
  const handleExitCampus = () => {
    if (window.confirm("Deseja mesmo sair do Virtual Campus? Seu progresso será redefinido.")) {
      if (audioRef.current) {
        audioRef.current.pause();
        setIsRadioPlaying(false);
      }
      setScreen("picker");
      setCurrentUser(null);
      setMessages(INITIAL_MESSAGES);
    }
  };

  // Render components according to screen state
  if (screen === "picker" || !currentUser) {
    return <AvatarPicker onEnter={handleEnterCampus} />;
  }

  const activeRoom = ROOMS.find((r) => r.id === currentRoomId);
  const activeStation = RADIO_STATIONS.find((st) => st.url === selectedStationUrl);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-300 flex flex-col font-sans transition-colors duration-300">
      
      {/* 🚀 Main Header */}
      <header className="h-auto md:h-16 border-b border-slate-800 flex flex-col md:flex-row items-center justify-between px-6 py-3 md:py-0 bg-slate-900/50 gap-4 z-40 sticky top-0 backdrop-blur-md">
        <div className="flex items-center gap-4 self-start md:self-auto">
          <div className="w-8 h-8 bg-cyan-500 rounded flex items-center justify-center text-slate-950 font-bold font-mono shadow-[0_0_10px_rgba(6,182,212,0.4)]">
            C
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-bold text-white uppercase tracking-wider font-display">Virtual_Campus_v4.02</span>
            <span className="text-[10px] text-slate-500 font-mono">ROOT / ROOMS / {activeRoom?.id.toUpperCase()}</span>
          </div>
        </div>

        {/* 📻 Online Radio Controller (Compact High Density) */}
        <div className="flex flex-wrap items-center gap-2.5 bg-slate-900/40 border border-slate-800 rounded px-3 py-1 w-full md:w-auto max-w-md font-mono text-[10px]">
          <button
            id="radioToggle"
            onClick={toggleRadio}
            className={`flex items-center justify-center gap-1.5 px-2.5 py-1 rounded text-[10px] uppercase font-bold tracking-wider cursor-pointer active:scale-95 transition-all ${
              isRadioPlaying
                ? "bg-rose-500/20 text-rose-300 border border-rose-500/30 hover:bg-rose-500/30 shadow-[0_0_10px_rgba(239,68,68,0.2)]"
                : "bg-cyan-600 text-slate-950 hover:bg-cyan-500 border border-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.3)]"
            }`}
            title={isRadioPlaying ? "Pausar Rádio" : "Tocar Rádio"}
          >
            <span>{isRadioPlaying ? "⏸️ Pause" : "📻 Radio"}</span>
          </button>

          <div className="flex-1 flex flex-col min-w-[110px]">
            <select
              id="radioStationSelect"
              value={selectedStationUrl}
              onChange={(e) => handleStationChange(e.target.value)}
              className="bg-transparent text-slate-200 text-[10px] font-bold focus:outline-none cursor-pointer w-full font-mono uppercase"
            >
              {RADIO_STATIONS.map((station) => (
                <option key={station.id} value={station.url} className="bg-slate-950 text-slate-300 text-xs font-mono">
                  {station.name}
                </option>
              ))}
            </select>
            {isRadioPlaying && activeStation && (
              <span className="text-[8px] text-cyan-400 font-mono uppercase tracking-widest mt-0.5 animate-pulse">
                Genre: {activeStation.genre} ({activeStation.bitrate}k)
              </span>
            )}
          </div>

          {/* Volume Control */}
          <div className="flex items-center gap-1.5 px-1.5 border-l border-slate-800">
            <span className="text-[10px] text-slate-400">VOL</span>
            <input
              id="radioVolumeSlider"
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={radioVolume}
              onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
              className="w-14 h-1 bg-slate-800 rounded appearance-none cursor-pointer accent-cyan-500"
              title={`Volume: ${Math.round(radioVolume * 100)}%`}
            />
          </div>
        </div>

        {/* Global System Stats from Design Theme */}
        <div className="hidden lg:flex gap-6 border-l border-slate-800 pl-6">
          <div className="flex flex-col items-end">
            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider font-mono">CPU Usage</span>
            <span className="text-xs font-mono text-cyan-400 italic">14.2%</span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider font-mono">Uptime</span>
            <span className="text-xs font-mono text-cyan-400">192:12:04</span>
          </div>
          <div className="flex items-center gap-2 ml-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] animate-pulse"></div>
            <span className="text-xs text-emerald-500 font-bold uppercase font-mono">Live</span>
          </div>
        </div>

        {/* User Badge, Ghost action & Exit */}
        <div className="flex items-center gap-2.5 w-full md:w-auto justify-end border-t md:border-t-0 pt-3 md:pt-0 border-slate-800/50">
          
          {/* Active User with Inline Customizable Status (Gather Town-style) */}
          <div className="flex items-center gap-2 bg-slate-900/45 border border-slate-800/80 hover:border-slate-700/80 px-2.5 py-1.5 rounded-xl text-[10px] max-w-xs font-mono transition-all">
            <div className={`w-6 h-6 rounded flex items-center justify-center text-xs shadow-md ${currentUser.color}`}>
              {currentUser.avatar}
            </div>
            <div className="flex flex-col text-left">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-slate-100 leading-tight truncate max-w-[90px]">{currentUser.name}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" title="Online" />
              </div>
              <input
                type="text"
                value={currentUser.activity || ""}
                onChange={(e) => {
                  const val = e.target.value.slice(0, 20);
                  setCurrentUser((prev) => prev ? { ...prev, activity: val } : null);
                }}
                placeholder="✍️ Escolha status..."
                className="bg-transparent text-[9px] text-cyan-400 font-bold border-none outline-none focus:ring-0 p-0 placeholder-slate-600 font-mono mt-0.5 w-24 focus:w-28 transition-all"
                title="Status do Gather Town (Ex: 🎯 Focado, ☕ Café, 🚀 Codando)"
              />
            </div>
          </div>

          {/* Ghost toggle */}
          <button
            id="ghostModeToggle"
            onClick={() => {
              setGhostMode(!ghostMode);
              setMessages((prev) => [
                ...prev,
                {
                  id: `sys-ghost-${Date.now()}`,
                  author: "Sistema",
                  text: `${currentUser.name} está agora ${!ghostMode ? "no MODO FANTASMA 👻" : "VISÍVEL no mapa"}.`,
                  timestamp: Date.now(),
                  isSystem: true,
                },
              ]);
            }}
            className={`w-7 h-7 rounded border flex items-center justify-center text-sm cursor-pointer hover:scale-105 active:scale-95 transition-all ${
              ghostMode
                ? "bg-purple-500/20 text-purple-300 border-purple-500/40 shadow-[0_0_8px_rgba(168,85,247,0.2)]"
                : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200"
            }`}
            title={ghostMode ? "Modo Fantasma Ativo (Visibilidade desabilitada)" : "Habilitar Modo Fantasma"}
          >
            👻
          </button>

          {/* Exit Button */}
          <button
            id="exitCampusButton"
            onClick={handleExitCampus}
            className="w-7 h-7 rounded bg-slate-900 border border-slate-800 text-rose-400 hover:text-rose-300 flex items-center justify-center text-sm cursor-pointer hover:scale-105 active:scale-95 transition-all"
            title="Sair do Campus"
          >
            🚪
          </button>
        </div>
      </header>

      {/* Radio error banner */}
      {radioError && (
        <div className="bg-amber-500/10 border-b border-amber-500/20 text-amber-300 text-xs text-center p-2 font-medium">
          ⚠️ {radioError}
        </div>
      )}

      {/* 🏛️ Main Interactive Dashboard Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Interactive Map & Rooms Panel */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-3 mb-4">
            <h2 className="text-2xl font-light italic text-white flex items-center gap-4">
              Virtual Campus <span className="text-xs font-mono text-slate-500 not-italic">[{allPeers.length + 1} ativos / 2.5D Grid]</span>
            </h2>
            <div className="flex gap-2">
              <button 
                onClick={() => handleMapClick(50, 50)} 
                className="px-3 py-1 bg-slate-900 border border-slate-800 text-[10px] uppercase font-bold text-slate-400 rounded hover:text-slate-200 hover:border-slate-700 transition-colors font-mono cursor-pointer"
              >
                Reset Pos
              </button>
              <button 
                onClick={() => setPeers(INITIAL_PEERS)} 
                className="px-3 py-1 bg-cyan-950/40 border border-cyan-500/30 text-[10px] uppercase font-bold text-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.15)] rounded hover:bg-cyan-900/40 transition-all font-mono cursor-pointer"
              >
                Re-Sync Peers
              </button>
            </div>
          </div>
          <p className="text-xs text-slate-400 mb-2 leading-relaxed">
            Navegue pelo campus! Entre nas salas pelo diretório ao lado ou clique nos blocos do mapa para caminhar até elas. Cada espaço possui um assistente virtual holográfico exclusivo.
          </p>

          {/* 🎫 Painel de Fila de Espera (Queue Management Widget) - Estilo Gather Town */}
          <div className="bg-amber-950/15 border border-amber-500/25 p-3.5 rounded-2xl shadow-lg flex flex-col sm:flex-row items-center justify-between gap-3 mb-4 animate-fade-in">
            <div className="flex items-center gap-2.5">
              <span className="text-xl">🎫</span>
              <div className="text-left">
                <h4 className="text-xs font-bold text-amber-300 font-display">Gerenciador de Fila de Espera</h4>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  Controle a fila do campus. Usuários na fila são organizados visualmente no rodapé do mapa!
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <button
                onClick={handleToggleQueue}
                className={`flex-1 sm:flex-none px-3 py-1.5 rounded-xl text-[10px] font-bold font-mono uppercase border transition-all ${
                  queue.includes(currentUser?.id || "")
                    ? "bg-rose-500/10 border-rose-500/40 text-rose-400 hover:bg-rose-500/20"
                    : "bg-amber-500 border-amber-400 text-slate-950 hover:bg-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.25)]"
                }`}
              >
                {queue.includes(currentUser?.id || "") ? "❌ Sair da Fila" : "🎫 Entrar na Fila"}
              </button>
              <button
                onClick={handleSimulatePeerJoinQueue}
                disabled={queue.length >= 5}
                className="flex-1 sm:flex-none px-3 py-1.5 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 rounded-xl text-[10px] font-bold font-mono uppercase transition-all disabled:opacity-40 disabled:pointer-events-none"
              >
                ➕ Simular Peer
              </button>
              <button
                onClick={handleCallNextInQueue}
                disabled={queue.length === 0}
                className="flex-1 sm:flex-none px-3 py-1.5 bg-amber-950/40 border border-amber-500/40 hover:bg-amber-950/60 text-amber-300 rounded-xl text-[10px] font-bold font-mono uppercase transition-all disabled:opacity-40 disabled:pointer-events-none shadow-[0_0_10px_rgba(245,158,11,0.1)]"
              >
                🔊 Chamar Próximo
              </button>
            </div>
          </div>

          {/* Simulated private space video chat (Spatial audio/video) */}
               {/* 🚪 Separate Rooms Directory (Horizontal Scroll Carousel) */}
          <div className="bg-slate-900/40 border border-slate-800/80 p-4 rounded-2xl shadow-xl space-y-2 mb-4">
            <div className="flex justify-between items-center border-b border-slate-800/60 pb-2">
              <div>
                <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest font-mono">Diretório de Salas</span>
                <h3 className="text-xs font-display font-bold text-slate-200">Painel de Teletransporte Instantâneo</h3>
              </div>
              <span className="text-[9px] font-mono text-slate-500 uppercase">
                Arraste para o lado para ver todas as salas ➜
              </span>
            </div>

            {/* Horizontal Scrollable list of rooms */}
            <div className="flex gap-3 overflow-x-auto pb-2 pt-1 custom-scrollbar snap-x">
              {ROOMS.map((room) => {
                const isCurrent = currentRoomId === room.id;
                const roomPeers = allPeers.filter(p => p.room === room.id);
                const totalPeople = roomPeers.length + (isCurrent ? 1 : 0);
                
                return (
                  <div 
                    key={room.id}
                    onClick={() => handleRoomSelect(room.id)}
                    className={`flex-none w-48 snap-start group relative p-3 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                      isCurrent 
                        ? "bg-cyan-950/25 border-cyan-500/50 shadow-[0_0_15px_rgba(6,182,212,0.15)]" 
                        : "bg-slate-950/50 border-slate-850 hover:border-slate-700 hover:bg-slate-900/60"
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2">
                        <span className="text-xl filter drop-shadow">{room.icon}</span>
                        <div className="text-left">
                          <h4 className={`text-xs font-bold leading-none ${isCurrent ? "text-cyan-300" : "text-slate-200 group-hover:text-cyan-300 transition-colors"}`}>
                            {room.name.replace("Principal", "").replace("de Convivência", "").replace("de Foco & Zen", "").replace(" & IoT", "").trim()}
                          </h4>
                          <span className="text-[8px] text-slate-500 font-mono mt-1 block leading-none">
                            Guia: {room.companionAvatar} {room.companionName}
                          </span>
                        </div>
                      </div>
                      {isCurrent ? (
                        <span className="bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 text-[8px] font-bold px-1.5 py-0.5 rounded font-mono uppercase">
                          AQUI 📍
                        </span>
                      ) : (
                        <span className="opacity-0 group-hover:opacity-100 bg-slate-900 border border-slate-800 text-slate-400 text-[8px] px-1.5 py-0.5 rounded font-mono uppercase transition-opacity">
                          ENTRAR
                        </span>
                      )}
                    </div>

                    {/* Compact list of avatars in this room */}
                    <div className="flex items-center gap-1 mt-3 border-t border-slate-900 pt-2 h-5">
                      <span className="text-[8px] text-slate-500 font-mono uppercase">Presença:</span>
                      <div className="flex -space-x-1 overflow-hidden">
                        {isCurrent && (
                          <div 
                            className={`w-4 h-4 rounded-full text-[9px] flex items-center justify-center border border-cyan-400/30 ${currentUser.color} ring-1 ring-slate-950`} 
                            title={`${currentUser.name} (Você)`}
                          >
                            {currentUser.avatar}
                          </div>
                        )}
                        {roomPeers.map(peer => (
                          <div 
                            key={peer.id} 
                            className={`w-4 h-4 rounded-full text-[9px] flex items-center justify-center border border-slate-800 ${peer.color} ring-1 ring-slate-950`}
                            title={peer.name}
                          >
                            {peer.avatar}
                          </div>
                        ))}
                      </div>
                      {totalPeople === 0 && (
                        <span className="text-[8px] text-slate-600 font-mono italic">Vazio</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Full Width Isometric Map Container */}
          <div className="w-full flex flex-col">
            <CampusMap
              rooms={ROOMS}
              currentUser={currentUser}
              peers={ghostMode ? [] : allPeers}
              queue={queue}
              onRoomSelect={handleRoomSelect}
              onMapClick={handleMapClick}
              onCompanionClick={handleOpenCompanionChat}
              onPropClick={handlePropClick}
              onPeerClick={(peer) => {
                // Custom simulated whisper when clicking other users
                setMessages((prev) => [
                  ...prev,
                  {
                    id: `peer-click-${Date.now()}`,
                    author: peer.name,
                    avatar: peer.avatar,
                    text: `Oi! Estou aqui no ${ROOMS.find((r) => r.id === peer.room)?.name || "campus"} focado em: ${peer.activity?.toLowerCase() || "trabalho"}. Bom te ver por aqui! 👋`,
                    timestamp: Date.now(),
                    room: currentRoomId,
                    isPrivate: true,
                  },
                ]);
              }}
            />
          </div>
        </div>

        {/* Right Column: Chat panel */}
        <div className="lg:col-span-4 h-full">
          <ChatPanel
            messages={messages}
            currentRoomId={currentRoomId}
            onSendMessage={handleSendMessage}
            onAskCompanion={() => {
              if (activeRoom) handleOpenCompanionChat(activeRoom);
            }}
          />
        </div>

        {/* 🏢 Bottom Row: Room-specific Interactive Module */}
        <div className="lg:col-span-12 border-t border-slate-800/80 pt-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800/60 pb-2">
            <h2 className="text-lg font-display font-bold text-indigo-300 flex items-center gap-2">
              ⚙️ Painel de Atividades: {activeRoom ? `${activeRoom.icon} ${activeRoom.name}` : "🗺️ Área Comum (Campus)"}
            </h2>
            <span className="text-[10px] text-slate-500 font-mono uppercase bg-slate-900 border border-slate-800 px-2.5 py-1 rounded">
              Ações específicas do ambiente
            </span>
          </div>

          {/* Dynamic render according to selected room */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
            
            {/* Context/Description panel left side: Integrated Realtime Room Environment View */}
            <div className="md:col-span-4 h-full">
              {activeRoom ? (
                <RoomEnvironmentView
                  roomId={activeRoom.id}
                  roomName={activeRoom.name}
                  roomDescription={activeRoom.description}
                  companionName={activeRoom.companionName}
                  companionAvatar={activeRoom.companionAvatar}
                  companionRole={activeRoom.companionRole}
                  onOpenCompanionChat={() => handleOpenCompanionChat(activeRoom)}
                  ledState={ledState}
                  fanSpeed={fanSpeed}
                  tempCelsius={tempCelsius}
                  isRadioPlaying={isRadioPlaying}
                  activeStationName={activeStation?.name}
                  totalPeople={allPeers.filter((p) => p.room === activeRoom.id).length + (currentUser.room === activeRoom.id ? 1 : 0)}
                />
              ) : (
                <div className="bg-slate-900/50 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between h-full min-h-[360px] shadow-xl">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="text-3xl filter drop-shadow animate-pulse">🗺️</div>
                      <div>
                        <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest font-mono">
                          Navegando no Campus
                        </span>
                        <h3 className="font-display font-bold text-sm text-slate-100 flex items-center gap-1.5">
                          Corredor Principal
                        </h3>
                      </div>
                    </div>
                    
                    <p className="text-xs text-slate-400 leading-relaxed bg-slate-950/20 p-2.5 rounded-lg border border-slate-800/40">
                      Você está circulando pela área externa e pelos corredores integrados do campus. Daqui você pode visualizar e caminhar para todos os ambientes de trabalho, reuniões e descompressão.
                    </p>
                  </div>

                  <div className="my-4 border border-dashed border-slate-800/60 rounded-xl p-3 bg-slate-950/20 text-center flex flex-col items-center justify-center min-h-[140px]">
                    <span className="text-2xl animate-bounce mb-2">👣</span>
                    <p className="text-[10px] text-slate-400 max-w-[200px] leading-relaxed">
                      Clique em qualquer uma das salas no mapa acima ou use o menu de "Locais do Campus" no topo do chat para entrar nos ambientes de interação!
                    </p>
                  </div>

                  <div className="border-t border-slate-800/80 pt-3 flex items-center justify-between text-[8px] font-mono text-slate-500 uppercase">
                    <span>Área Comum Aberta</span>
                    <span className="text-emerald-500 animate-pulse">● STATUS: NOMINAL</span>
                  </div>
                </div>
              )}
            </div>

            {/* Interactive Module right side */}
            <div className="md:col-span-8 h-full">
              
              {/* CAMPUS GLOBAL DIRECTORY INTERACTION */}
              {currentRoomId === "campus" && (
                <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 flex flex-col justify-between h-full min-h-[360px] shadow-lg">
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest font-mono">Guia de Ambientes 🗺️</span>
                      <h3 className="text-base font-display font-bold text-slate-100">Guia de Locais & Integrações</h3>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        Bem-vindo ao mapa do campus em 2.5D! Cada sala possui um ecossistema único em tempo real, equipado com assistentes inteligentes, canais de rádio sintonizáveis e painéis interativos.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                      {ROOMS.map((room) => {
                        const peersCount = peers.filter((p) => p.room === room.id).length;
                        return (
                          <div 
                            key={`guide-item-${room.id}`}
                            onClick={() => handleRoomSelect(room.id)}
                            className="bg-slate-950/80 border border-slate-800 hover:border-indigo-500/50 p-2.5 rounded-xl flex items-center justify-between cursor-pointer group transition-all hover:-translate-y-0.5"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="text-lg filter drop-shadow group-hover:scale-110 transition-transform">{room.icon}</span>
                              <div className="text-left min-w-0">
                                <h4 className="text-xs font-bold text-slate-200 group-hover:text-indigo-400 truncate">{room.name}</h4>
                                <p className="text-[9px] text-slate-500 truncate">{room.companionName} • {room.companionRole}</p>
                              </div>
                            </div>
                            <span className="text-[9px] font-mono bg-indigo-950/50 border border-indigo-900/40 text-indigo-400 px-2 py-0.5 rounded-full flex items-center gap-1 shrink-0">
                              <span className={`w-1 h-1 rounded-full ${peersCount > 0 ? "bg-indigo-400 animate-pulse" : "bg-slate-500"}`} />
                              {peersCount}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="border-t border-slate-800/60 pt-4 flex flex-col sm:flex-row justify-between items-center gap-3 mt-4 text-[10px] text-slate-400 font-sans">
                    <span className="flex items-center gap-1.5">
                      💡 <strong>Dica de Navegação:</strong> Aproxime-se das salas caminhando ou use o menu "Locais" para transitar.
                    </span>
                    <button 
                      onClick={() => handleRoomSelect("lobby")}
                      className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-slate-950 font-bold uppercase font-mono text-[9px] rounded-lg tracking-wider transition-all cursor-pointer"
                    >
                      Ir para Entrada 🏛️
                    </button>
                  </div>
                </div>
              )}

              {/* LOBBY INTERACTION */}
              {currentRoomId === "lobby" && (
                activePropInteraction === "podium" ? (
                  <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl p-5 flex flex-col justify-between h-full min-h-[250px] shadow-lg">
                    <div className="space-y-1 mb-2">
                      <span className="text-xs font-bold text-amber-400 uppercase tracking-widest font-mono">Pódio do Campus 🎙️</span>
                      <h3 className="text-sm font-display font-semibold text-slate-100">Fazer Transmissão para Todos</h3>
                      <p className="text-[11px] text-slate-400">Mande um aviso chamativo que será transmitido instantaneamente no chat geral para todo o campus!</p>
                    </div>
                    <form onSubmit={handleBroadcastSubmit} className="space-y-3 pt-3 border-t border-slate-800/60">
                      <input
                        type="text"
                        placeholder="Digite o anúncio geral (ex: Reunião do time em 5 min!)..."
                        value={broadcastText}
                        onChange={(e) => setBroadcastText(e.target.value.slice(0, 80))}
                        className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-100 outline-none font-mono"
                        maxLength={80}
                        required
                      />
                      <div className="flex justify-between items-center">
                        <button
                          type="button"
                          onClick={() => setActivePropInteraction(null)}
                          className="text-[10px] uppercase font-bold text-slate-500 hover:text-slate-300 font-mono"
                        >
                          ◀ Voltar ao Lobby
                        </button>
                        <button
                          type="submit"
                          className="bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-[11px] font-mono uppercase px-3 py-1.5 rounded transition-all shadow-[0_0_8px_rgba(245,158,11,0.3)] cursor-pointer"
                        >
                          Falar no Microfone 🔊
                        </button>
                      </div>
                    </form>
                  </div>
                ) : (
                  <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 flex flex-col justify-center h-full min-h-[250px] shadow-lg text-center space-y-4">
                    <span className="text-xs font-bold text-amber-400 uppercase tracking-widest font-mono">Boas-vindas</span>
                    <h3 className="text-base font-display font-semibold text-slate-100">Como funciona o Virtual Campus?</h3>
                    <p className="text-xs text-slate-400 max-w-lg mx-auto leading-relaxed">
                      Você pode mover seu avatar fofo no mapa clicando nas salas ou no chão. Divirta-se conversando de forma privada com cada assistente de IA holográfico: Olivia no lobby, Arthur na reunião, Zoe no lounge, Max no workspace, Yuki no foco, Leo na mecânica ou Lyra na música!
                    </p>
                    <div className="flex flex-wrap gap-2 justify-center pt-2">
                      <button
                        onClick={() => setActivePropInteraction("podium")}
                        className="bg-amber-600/20 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 text-[10px] font-bold font-mono uppercase px-3 py-1 rounded transition-all cursor-pointer"
                      >
                        🎙️ Subir no Pódio de Transmissão
                      </button>
                      <span className="bg-slate-950 border border-slate-800 text-[10px] text-slate-400 px-2.5 py-1 rounded">🤝 Reunião: Ata</span>
                      <span className="bg-slate-950 border border-slate-800 text-[10px] text-slate-400 px-2.5 py-1 rounded">💼 Workspace: Post-its</span>
                      <span className="bg-slate-950 border border-slate-800 text-[10px] text-slate-400 px-2.5 py-1 rounded">🎯 Foco: Relaxar</span>
                    </div>
                  </div>
                )
              )}

              {/* MEETING ROOM INTERACTION */}
              {currentRoomId === "meeting" && (
                <div className="flex flex-col h-full space-y-2">
                  <div className="flex gap-2 bg-slate-950 border border-slate-850 p-1 rounded text-[9px] font-mono w-fit">
                    <button 
                      onClick={() => setActivePropInteraction(null)}
                      className={`px-3 py-1 rounded uppercase font-bold cursor-pointer transition-all ${!activePropInteraction ? "bg-cyan-600 text-slate-950 font-bold" : "text-slate-400 hover:text-white"}`}
                    >
                      📋 Pauta de Reunião
                    </button>
                    <button 
                      onClick={() => setActivePropInteraction("screen_share")}
                      className={`px-3 py-1 rounded uppercase font-bold cursor-pointer transition-all ${activePropInteraction === "screen_share" ? "bg-cyan-600 text-slate-950 font-bold" : "text-slate-400 hover:text-white"}`}
                    >
                      📺 Projetor de Slides (Screen)
                    </button>
                  </div>

                  {activePropInteraction === "screen_share" ? (
                    <ScreenShareTV />
                  ) : (
                    <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl p-5 flex flex-col justify-between h-full min-h-[250px] shadow-lg">
                      <div className="space-y-1 mb-3">
                        <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest font-mono">Pauta & Agenda</span>
                        <h3 className="text-sm font-display font-semibold text-slate-100">Lista de Pautas de Discussão</h3>
                      </div>

                      {/* Agenda Checkbox list */}
                      <div className="space-y-2 overflow-y-auto max-h-[140px] pr-2">
                        {agendaItems.map((item) => (
                          <div
                            key={item.id}
                            onClick={() => handleToggleAgenda(item.id)}
                            className={`flex items-center gap-2.5 p-2 rounded-lg border border-slate-800 bg-slate-950/40 cursor-pointer transition-all hover:bg-slate-950 ${
                              item.done ? "opacity-50" : ""
                            }`}
                          >
                            <span className="text-sm font-mono text-cyan-400">
                              {item.done ? "☑️" : "⬜"}
                            </span>
                            <span className={`text-xs text-slate-200 ${item.done ? "line-through text-slate-500" : ""}`}>
                              {item.text}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Add Agenda Item */}
                      <form onSubmit={handleAddAgenda} className="flex gap-2 border-t border-slate-800/60 pt-3 mt-3">
                        <input
                          id="agendaInput"
                          type="text"
                          value={newAgendaText}
                          onChange={(e) => setNewAgendaText(e.target.value)}
                          placeholder="Adicionar novo tópico à pauta..."
                          className="flex-1 bg-slate-950/80 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100 outline-none placeholder-slate-500 font-sans"
                          maxLength={100}
                        />
                        <button
                          id="addAgendaButton"
                          type="submit"
                          className="bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs px-3 py-1.5 rounded-lg transition-all cursor-pointer font-mono uppercase"
                        >
                          Anotar 📝
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              )}

              {/* LOUNGE INTERACTION */}
              {currentRoomId === "lounge" && (
                <div className="flex flex-col h-full space-y-2">
                  <div className="flex gap-2 bg-slate-950 border border-slate-850 p-1 rounded text-[9px] font-mono w-fit">
                    <button 
                      onClick={() => setActivePropInteraction(null)}
                      className={`px-3 py-1 rounded uppercase font-bold cursor-pointer transition-all ${!activePropInteraction ? "bg-pink-600 text-slate-950 font-bold" : "text-slate-400 hover:text-white"}`}
                    >
                      🛋️ Espaço Convivência
                    </button>
                    <button 
                      onClick={() => setActivePropInteraction("arcade")}
                      className={`px-3 py-1 rounded uppercase font-bold cursor-pointer transition-all ${activePropInteraction === "arcade" ? "bg-pink-600 text-slate-950 font-bold" : "text-slate-400 hover:text-white"}`}
                    >
                      🕹️ Fliperama Retro (Snake)
                    </button>
                  </div>

                  {activePropInteraction === "arcade" ? (
                    <RetroArcade />
                  ) : (
                    <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl p-5 flex flex-col justify-between h-full min-h-[250px] shadow-lg">
                      <div>
                        <span className="text-xs font-bold text-pink-400 uppercase tracking-widest font-mono">Espaço Convivência</span>
                        <h3 className="text-sm font-display font-semibold text-slate-100 mb-2">Interações Divertidas</h3>
                        <p className="text-[11px] text-slate-400">Gire a moeda para tirar a sorte ou peça uma piada descontraída para Zoe!</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-2">
                        {/* Coin flip card */}
                        <div className="bg-slate-950/40 border border-slate-800 rounded-xl p-3 text-center flex flex-col items-center justify-center space-y-2">
                          <span className="text-[10px] uppercase font-bold text-slate-400 font-mono">Decisão Rápida</span>
                          <button
                            id="loungeCoinFlipButton"
                            onClick={triggerFlipCoin}
                            className="bg-pink-600/20 hover:bg-pink-500/20 border border-pink-500/30 text-pink-200 text-xs px-3 py-1 rounded font-semibold active:scale-95 transition-all cursor-pointer"
                          >
                            🪙 Cara ou Coroa?
                          </button>
                          {flipResult && (
                            <div className="text-sm font-display font-bold text-pink-300 animate-pulse mt-1">
                              Resultado: {flipResult}
                            </div>
                          )}
                        </div>

                        {/* Fun jokes card */}
                        <div className="bg-slate-950/40 border border-slate-800 rounded-xl p-3 text-center flex flex-col items-center justify-center space-y-2">
                          <span className="text-[10px] uppercase font-bold text-slate-400 font-mono">Humor Dev</span>
                          <button
                            id="loungeJokeButton"
                            onClick={retrieveLoungeJoke}
                            className="bg-pink-600/20 hover:bg-pink-500/20 border border-pink-500/30 text-pink-200 text-xs px-3 py-1 rounded font-semibold active:scale-95 transition-all cursor-pointer"
                          >
                            💬 Piada Rápida
                          </button>
                          {loungeJoke && (
                            <div className="text-[10px] text-slate-300 italic max-w-xs mt-1 leading-normal">
                              &ldquo;{loungeJoke}&rdquo;
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="text-[10px] text-center text-slate-500 italic mt-2">
                        Lounge: o local perfeito para refrescar as ideias entre as entregas!
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* CO-WORKING WORKSPACE NOTES */}
              {currentRoomId === "workspace" && (
                <div className="flex flex-col h-full space-y-2">
                  <div className="flex gap-2 bg-slate-950 border border-slate-850 p-1 rounded text-[9px] font-mono w-fit">
                    <button 
                      onClick={() => setActivePropInteraction(null)}
                      className={`px-3 py-1 rounded uppercase font-bold cursor-pointer transition-all ${!activePropInteraction ? "bg-sky-600 text-slate-950 font-bold" : "text-slate-400 hover:text-white"}`}
                    >
                      📌 Mural de Post-its
                    </button>
                    <button 
                      onClick={() => setActivePropInteraction("whiteboard")}
                      className={`px-3 py-1 rounded uppercase font-bold cursor-pointer transition-all ${activePropInteraction === "whiteboard" ? "bg-sky-600 text-slate-950 font-bold" : "text-slate-400 hover:text-white"}`}
                    >
                      🎨 Lousa de Desenho (Lousa)
                    </button>
                  </div>

                  {activePropInteraction === "whiteboard" ? (
                    <WhiteboardCanvas />
                  ) : (
                    <WorkspaceNotes
                      notes={notes}
                      onAddNote={handleAddNote}
                      onDeleteNote={handleDeleteNote}
                    />
                  )}
                </div>
              )}

              {/* FOCUS SPACE ZEN */}
              {currentRoomId === "focus" && <FocusBubble />}

              {/* IOT WORKBENCH (MECHANICS ROOM) */}
              {currentRoomId === "mechanics" && (
                <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl p-5 flex flex-col justify-between h-full min-h-[250px] shadow-lg">
                  <div>
                    <span className="text-xs font-bold text-purple-400 uppercase tracking-widest font-mono">Oficina & Arduino</span>
                    <h3 className="text-sm font-display font-semibold text-slate-100 mb-2">Bancada de Testes IoT (Simulado)</h3>
                    <p className="text-[11px] text-slate-400 leading-normal">Interaja com os sensores e atuadores da bancada virtual para simular lógica de hardware.</p>
                  </div>

                  <div className="grid grid-cols-3 gap-3 my-3">
                    {/* LED Switch */}
                    <div className="bg-slate-950/50 border border-slate-800/80 rounded-xl p-3 text-center space-y-2 flex flex-col items-center justify-center">
                      <span className="text-[9px] font-mono text-slate-400">LED PILOTO</span>
                      <div className={`w-6 h-6 rounded-full border ${
                        ledState 
                          ? "bg-purple-500 border-purple-400 shadow-[0_0_12px_rgba(168,85,247,0.6)] animate-pulse" 
                          : "bg-slate-800 border-slate-700"
                      }`} />
                      <button
                        id="mechanicsLedButton"
                        onClick={() => {
                          const nextLed = !ledState;
                          setLedState(nextLed);
                          syncIotToSocket(nextLed, fanSpeed, tempCelsius);
                          setMessages((prev) => [
                            ...prev,
                            { id: `led-${Date.now()}`, author: "Sistema", text: `💡 LED Piloto do Workspace mecânico ${nextLed ? "Ligado" : "Desligado"}`, timestamp: Date.now(), isSystem: true },
                          ]);
                        }}
                        className="bg-purple-600 hover:bg-purple-500 text-[10px] text-slate-950 font-bold px-2 py-0.5 rounded font-mono uppercase cursor-pointer"
                      >
                        {ledState ? "Desligar" : "Ligar"}
                      </button>
                    </div>

                    {/* COOLER FAN */}
                    <div className="bg-slate-950/50 border border-slate-800/80 rounded-xl p-3 text-center space-y-2 flex flex-col items-center justify-center">
                      <span className="text-[9px] font-mono text-slate-400">VENTILADOR IoT</span>
                      <div className={`text-xl ${fanSpeed !== "off" ? "animate-spin" : "opacity-40"}`}>
                        ⚙️
                      </div>
                      <div className="flex gap-1">
                        <button
                          id="mechanicsFanLow"
                          onClick={() => {
                            setFanSpeed("low");
                            syncIotToSocket(ledState, "low", tempCelsius);
                          }}
                          className={`text-[9px] font-bold px-1.5 rounded font-mono ${
                            fanSpeed === "low" ? "bg-purple-600 text-slate-950 font-bold" : "bg-slate-800 text-slate-400"
                          }`}
                        >
                          L
                        </button>
                        <button
                          id="mechanicsFanHigh"
                          onClick={() => {
                            setFanSpeed("high");
                            syncIotToSocket(ledState, "high", tempCelsius);
                          }}
                          className={`text-[9px] font-bold px-1.5 rounded font-mono ${
                            fanSpeed === "high" ? "bg-purple-600 text-slate-950 font-bold animate-pulse" : "bg-slate-800 text-slate-400"
                          }`}
                        >
                          H
                        </button>
                        <button
                          id="mechanicsFanOff"
                          onClick={() => {
                            setFanSpeed("off");
                            syncIotToSocket(ledState, "off", tempCelsius);
                          }}
                          className={`text-[9px] font-bold px-1.5 rounded font-mono ${
                            fanSpeed === "off" ? "bg-red-950 text-red-400" : "bg-slate-800 text-slate-400"
                          }`}
                        >
                          X
                        </button>
                      </div>
                    </div>

                    {/* TEMPERATURE */}
                    <div className="bg-slate-950/50 border border-slate-800/80 rounded-xl p-3 text-center space-y-1 flex flex-col items-center justify-center">
                      <span className="text-[9px] font-mono text-slate-400">TERMÔMETRO</span>
                      <span className="text-base font-bold font-mono text-purple-300">{tempCelsius}°C</span>
                      <div className="flex gap-1.5">
                        <button
                          id="mechanicsTempDown"
                          onClick={() => {
                            setTempCelsius((t) => {
                              const nextT = Math.max(16, t - 1);
                              syncIotToSocket(ledState, fanSpeed, nextT);
                              return nextT;
                            });
                          }}
                          className="w-5 h-5 rounded bg-slate-800 text-xs font-bold text-slate-300 flex items-center justify-center hover:bg-slate-700 cursor-pointer"
                        >
                          -
                        </button>
                        <button
                          id="mechanicsTempUp"
                          onClick={() => {
                            setTempCelsius((t) => {
                              const nextT = Math.min(38, t + 1);
                              syncIotToSocket(ledState, fanSpeed, nextT);
                              return nextT;
                            });
                          }}
                          className="w-5 h-5 rounded bg-slate-800 text-xs font-bold text-slate-300 flex items-center justify-center hover:bg-slate-700 cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>

                  <span className="text-[9px] text-slate-500 font-mono text-center block">
                    Bancada virtual simulada por WebSockets e APIs em Node.js.
                  </span>
                </div>
              )}

              {/* MUSIC EQUALIZER & DJ DECK */}
              {currentRoomId === "music" && (
                <div className="flex flex-col h-full space-y-2">
                  <div className="flex gap-2 bg-slate-950 border border-slate-850 p-1 rounded text-[9px] font-mono w-fit">
                    <button 
                      onClick={() => setActivePropInteraction(null)}
                      className={`px-3 py-1 rounded uppercase font-bold cursor-pointer transition-all ${!activePropInteraction ? "bg-indigo-600 text-slate-950 font-bold" : "text-slate-400 hover:text-white"}`}
                    >
                      📻 Radar Equalizador
                    </button>
                    <button 
                      onClick={() => setActivePropInteraction("dj_deck")}
                      className={`px-3 py-1 rounded uppercase font-bold cursor-pointer transition-all ${activePropInteraction === "dj_deck" ? "bg-indigo-600 text-slate-950 font-bold" : "text-slate-400 hover:text-white"}`}
                    >
                      🎹 DJ Synthesizer (Synth)
                    </button>
                  </div>

                  {activePropInteraction === "dj_deck" ? (
                    <DJDeck />
                  ) : (
                    <MusicVisualizer
                      isPlaying={isRadioPlaying}
                      stationName={activeStation?.name}
                    />
                  )}
                </div>
              )}

            </div>
          </div>
        </div>

      </main>

      {/* 🚀 Active AI Companion Floating Conversation Modal overlay */}
      {companionRoomChat && (
        <CompanionChatModal
          room={companionRoomChat}
          chatHistory={companionHistory}
          isTyping={companionIsTyping}
          onSendMessage={handleAskCompanion}
          onClose={handleCloseCompanionChat}
        />
      )}

      {/* Footer Bar */}
      <footer className="mt-12 h-auto md:h-10 bg-slate-900 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between px-6 py-3 md:py-0 gap-3 text-[10px] font-mono text-slate-500">
        <div className="flex items-center gap-6">
          <span className="uppercase text-slate-500">Build: 0xF29A_PRD</span>
          <span className="uppercase text-slate-500">Lat: -23.5505 | Lng: -46.6333</span>
        </div>
        <p className="text-slate-400 font-sans text-center md:text-left">
          Virtual Campus © 2026 • Projetado com foco em acessibilidade e inclusão social.
        </p>
        <div className="flex items-center gap-4">
          <span className="text-slate-600">SECURE SHELL AES-256 ACTIVE</span>
          <span className="text-slate-400">{new Date().toISOString().replace('T', ' ').substring(0, 19)} UTC</span>
        </div>
      </footer>

    </div>
  );
}
