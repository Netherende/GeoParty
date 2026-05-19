import express from "express";
import { getRandomPrompt } from "../src/lib/gameData";
import { createNewParty, type Party } from "../src/lib/types";

const app = express();
app.use(express.json());

// In-Memory store (Beachte: Auf Vercel Serverless ist dieser für kurze Zeit/pro Instanz verfügbar)
// Für echte Produktion empfiehlt sich Vercel KV/Redis.
const parties = new Map<string, Party>();

app.get("/api/party/:code", (req, res) => {
  const code = req.params.code.toUpperCase();
  const party = parties.get(code);
  if (!party) return res.status(404).json({ error: "Party not found" });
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
      const cleanAnswer = answer?.trim().toLowerCase() || "";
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

export default app;
