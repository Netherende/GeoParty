import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { getRandomPrompt } from "./src/lib/gameData.ts";
import { createNewParty, type Party } from "./src/lib/types.ts";

// Standard party store
const parties = new Map<string, Party>();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/party/:code", (req, res) => {
    const code = req.params.code.toUpperCase();
    const party = parties.get(code);
    if (!party) {
        return res.status(404).json({ error: "Party not found" });
    }
    res.json(party);
  });

  app.post("/api/party/:code", (req, res) => {
    const code = req.params.code.toUpperCase();
    const { action, playerId, playerName, answer } = req.body;

    let party = parties.get(code);

    if (action === 'create') {
      party = createNewParty(playerId, playerName, code);
      parties.set(code, party);
      return res.json(party);
    }

    if (!party) return res.status(404).json({ error: 'Party not found' });

    if (action === 'join') {
      if (!party.players.find(p => p.id === playerId)) {
        party.players.push({ id: playerId, name: playerName, score: 0 });
        party.lastUpdated = Date.now();
      }
    }

    if (action === 'start' && party.hostId === playerId) {
      const promptData = getRandomPrompt();
      party.status = 'playing';
      party.currentGame = {
        prompt: promptData.prompt,
        validAnswers: promptData.answers,
        givenAnswers: [],
        currentPlayerIndex: 0
      };
      party.lastUpdated = Date.now();
    }

    if (action === 'submit_answer' && party.status === 'playing' && party.currentGame) {
      const currentP = party.players[party.currentGame.currentPlayerIndex];
      if (currentP.id === playerId) {
        const cleanAnswer = answer.trim().toLowerCase();
        const isValid = party.currentGame.validAnswers.includes(cleanAnswer);
        const isAlreadyGiven = party.currentGame.givenAnswers.some(a => a.answer.toLowerCase() === cleanAnswer);

        if (isValid && !isAlreadyGiven) {
          party.currentGame.givenAnswers.push({ answer: cleanAnswer, playerName: currentP.name });
          const player = party.players.find(p => p.id === playerId);
          if (player) player.score += 1;
          party.lastResult = 'correct';
        } else {
          party.lastResult = 'wrong';
        }
        
        // Next player turn based
        party.currentGame.currentPlayerIndex = (party.currentGame.currentPlayerIndex + 1) % party.players.length;
        party.lastUpdated = Date.now();
        
        return res.json(party);
      }
    }

    if (action === 'next_round' && party.hostId === playerId) {
      const promptData = getRandomPrompt();
      party.currentGame = {
        prompt: promptData.prompt,
        validAnswers: promptData.answers,
        givenAnswers: [],
        currentPlayerIndex: 0
      };
      party.lastUpdated = Date.now();
    }

    res.json(party);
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

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
