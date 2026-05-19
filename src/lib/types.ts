import { getRandomPrompt } from "./gameData";

export type Player = { id: string; name: string; score: number };

export type Party = {
  code: string;
  hostId: string;
  status: 'lobby' | 'playing' | 'finished';
  players: Player[];
  currentGame: {
    prompt: string;
    validAnswers: string[];
    givenAnswers: { answer: string; playerName: string }[];
    currentPlayerIndex: number;
  } | null;
  lastUpdated: number;
  lastResult?: 'correct' | 'wrong';
};

export function createNewParty(hostId: string, hostName: string, code: string): Party {
  return {
    code,
    hostId,
    status: 'lobby',
    players: [{ id: hostId, name: hostName, score: 0 }],
    currentGame: null,
    lastUpdated: Date.now()
  };
}
