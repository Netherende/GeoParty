import { useEffect, useState, FormEvent } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { motion, AnimatePresence } from 'motion/react';
import { Users, Crown, Play, CheckCircle2, XCircle } from 'lucide-react';
import type { Party } from '@/src/lib/types.ts';

interface PartyViewProps {
  code: string;
  onExit: () => void;
}

export default function PartyView({ code, onExit }: PartyViewProps) {
  const [party, setParty] = useState<Party | null>(null);
  const [playerId, setPlayerId] = useState('');
  const [answerInput, setAnswerInput] = useState('');
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);

  const joinUrl = typeof window !== 'undefined' ? `${window.location.origin}` : '';

  useEffect(() => {
    const id = localStorage.getItem('geo_player_id');
    if (id) setPlayerId(id);

    const fetchState = async () => {
      try {
        const res = await fetch(`/api/party/${code}`);
        if (res.ok) {
          setParty(await res.json());
        } else if (res.status === 404) {
          onExit();
        }
      } catch (err) {
        console.error("Polling error", err);
      }
    };
    
    fetchState();
    const interval = setInterval(fetchState, 1500);
    return () => clearInterval(interval);
  }, [code, onExit]);

  const handleAction = async (action: string, extraBody = {}) => {
    try {
      const res = await fetch(`/api/party/${code}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, playerId, ...extraBody })
      });
      if (res.ok) {
        const data = await res.json();
        setParty(data);
        if (data.lastResult) {
          setFeedback(data.lastResult);
          setTimeout(() => setFeedback(null), 2000);
        }
      }
    } catch (err) {
      console.error("Action error", err);
    }
  };

  const submitAnswer = (e: FormEvent) => {
    e.preventDefault();
    if (!answerInput.trim()) return;
    handleAction('submit_answer', { answer: answerInput });
    setAnswerInput('');
  };

  if (!party) return <div className="mt-20 animate-pulse text-purple-400 text-center w-full">Lade Party...</div>;

  const isHost = party.hostId === playerId;
  const isPlaying = party.status === 'playing' && party.currentGame;
  const currentPlayer = isPlaying ? party.players[party.currentGame!.currentPlayerIndex] : null;
  const isMyTurn = currentPlayer?.id === playerId;

  return (
    <div className="w-full max-w-7xl mx-auto flex flex-col min-h-screen pt-6 pb-20" id="party-view">
      {/* Navigation / Header */}
      <nav className="h-20 bg-black/40 backdrop-blur-md px-6 md:px-10 flex items-center justify-between rounded-3xl border border-white/10 z-10 mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/20">
            <Users className="w-6 h-6 text-white" />
          </div>
          <span className="text-2xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400 uppercase">GEOPARTY</span>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex flex-col items-end">
            <span className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Party Code</span>
            <span className="text-xl font-mono font-bold text-purple-400 tracking-widest">{code}</span>
          </div>
          <div className="hidden md:block h-10 w-[1px] bg-white/10 mx-2"></div>
          <button 
            onClick={onExit}
            className="bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg border border-white/10 text-xs font-medium transition-all text-white/70 hover:text-white"
          >
            Spiel verlassen
          </button>
        </div>
      </nav>

      <main className="flex-1 grid grid-cols-12 gap-8 z-10 w-full mb-8">
        <AnimatePresence mode="wait">
          {!isPlaying ? (
            /* --- LOBBY VIEW --- */
            <motion.div 
              key="lobby"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="col-span-12 glass-panel rounded-[2rem] p-8 md:p-12 overflow-hidden relative"
            >
              <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 rounded-full blur-[80px] -mr-32 -mt-32"></div>
              
              <div className="flex flex-col md:flex-row gap-12 relative z-10">
                <div className="flex-1">
                  <h2 className="text-4xl font-black mb-8 flex items-center gap-3">
                    <Users className="w-10 h-10 text-purple-400" /> 
                    <span className="gradient-text">Die Lobby</span>
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {party.players.map((p) => (
                      <motion.div 
                        layout
                        key={p.id} 
                        className="flex items-center justify-between bg-white/5 p-5 rounded-2xl border border-white/10 hover:bg-white/10 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg shadow-lg ${p.id === party.hostId ? 'bg-purple-600 text-white shadow-purple-900/50' : 'bg-white/10 text-white/70 border border-white/10'}`}>
                            {p.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-white text-lg">{p.name}</span>
                              {p.id === party.hostId && <Crown className="w-4 h-4 text-yellow-500" />}
                            </div>
                            <span className="text-xs text-gray-400 uppercase tracking-widest">{p.id === playerId ? "Du" : "Spieler"}</span>
                          </div>
                        </div>
                        <div className="text-xl font-black text-white/30 italic">{p.score}</div>
                      </motion.div>
                    ))}
                  </div>

                  {isHost ? (
                    <button 
                      onClick={() => handleAction('start')}
                      className="w-full mt-10 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-black py-5 rounded-2xl flex items-center justify-center gap-3 shadow-xl shadow-purple-900/40 transition-all transform hover:scale-[1.02] active:scale-[0.98] text-lg uppercase tracking-widest"
                    >
                      <Play className="w-6 h-6 fill-current" /> Spiel starten
                    </button>
                  ) : (
                    <div className="w-full mt-10 text-center text-gray-500 py-6 border-2 border-dashed border-white/5 rounded-2xl font-bold uppercase tracking-widest animate-pulse">
                      Warte auf Host...
                    </div>
                  )}
                </div>

                {isHost && (
                  <div className="flex flex-col items-center justify-center bg-black/40 p-10 rounded-3xl border border-white/10 shrink-0">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-[0.2em] mb-6">Zum Beitreten scannen</p>
                    <div className="bg-white p-6 rounded-2xl shadow-2xl">
                      <QRCodeSVG value={joinUrl} size={180} />
                    </div>
                    <p className="mt-6 text-sm font-mono text-purple-400">{joinUrl}</p>
                  </div>
                )}
              </div>
            </motion.div>
          ) : (
            /* --- GAMEPLAY VIEW --- */
            <div className="col-span-12 grid grid-cols-12 gap-8 w-full">
              {/* Main Game Space */}
              <div className="col-span-12 lg:col-span-8 flex flex-col gap-8">
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="bg-white/5 border border-white/10 rounded-[2.5rem] p-10 shadow-2xl relative overflow-hidden"
                >
                  <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-purple-500 to-pink-500"></div>
                  <div className="flex items-center gap-2 mb-6">
                    <span className="px-4 py-1.5 bg-purple-500/20 text-purple-300 text-[10px] font-black rounded-full border border-purple-500/30 uppercase tracking-[0.2em]">Aktuelle Runde</span>
                  </div>
                  <h1 className="text-4xl md:text-5xl font-black leading-tight mb-4 gradient-text">
                    {party.currentGame!.prompt}
                  </h1>
                  <p className="text-gray-400 text-lg">Nenne ein passendes Land. Du hast ein wenig Zeit pro Zug.</p>
                </motion.div>

                <div className="flex-1 bg-black/20 border border-white/10 rounded-[2.5rem] p-8 flex flex-col min-h-[300px]">
                  <div className="flex items-center justify-between mb-8 px-2">
                    <h3 className="text-xs font-black text-gray-500 uppercase tracking-[0.3em]">Bisherige Antworten ({party.currentGame!.givenAnswers.length})</h3>
                    <span className="text-[10px] text-purple-400 font-bold uppercase tracking-widest">Punktgewinn pro Antwort</span>
                  </div>
                  <div className="flex flex-wrap gap-3 content-start overflow-y-auto max-h-[400px] pr-2 custom-scrollbar">
                    {party.currentGame!.givenAnswers.length > 0 ? (
                      party.currentGame!.givenAnswers.map((ans, idx) => (
                        <motion.div 
                          initial={{ scale: 0.9, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          key={idx} 
                          className="px-5 py-3 bg-white/5 border border-white/10 rounded-2xl flex items-center gap-4 shadow-sm"
                        >
                          <span className="text-lg font-bold capitalize text-white">{ans.answer}</span>
                          <span className="text-[10px] bg-white/10 px-2 py-1 rounded-md uppercase text-gray-400 font-black tracking-wider">{ans.playerName}</span>
                        </motion.div>
                      ))
                    ) : (
                      <div className="w-full flex flex-col items-center justify-center py-20 text-gray-700">
                         <div className="w-16 h-16 rounded-full border-4 border-gray-800 border-t-purple-500/50 animate-spin mb-4"></div>
                         <p className="uppercase tracking-widest font-black text-xs">Warten auf erste Antwort</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className={`h-28 rounded-[2.5rem] p-4 flex items-center gap-4 transition-all duration-500 ${isMyTurn ? 'bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/50 ring-4 ring-purple-500/10' : 'bg-white/5 border border-white/10'}`}>
                  <div className="flex-1 h-full">
                    <form onSubmit={submitAnswer} className="h-full flex gap-4">
                      <input 
                        type="text" 
                        disabled={!isMyTurn}
                        value={answerInput}
                        onChange={(e) => setAnswerInput(e.target.value)}
                        placeholder={isMyTurn ? "Tippe deine Antwort..." : "Warten auf Gegner..."}
                        className="flex-1 h-full bg-black/40 border border-white/10 rounded-3xl px-8 text-xl focus:outline-none focus:border-purple-500 transition-all font-bold placeholder:text-gray-700 disabled:opacity-30" 
                        id="game-input"
                      />
                      {isMyTurn && (
                        <button 
                          type="submit"
                          className="h-full px-10 bg-white text-black font-black rounded-3xl hover:bg-purple-50 transition-all flex items-center gap-3 text-lg uppercase tracking-widest shadow-xl shadow-black/20"
                        >
                          Senden
                          <Play className="w-5 h-5 fill-current" />
                        </button>
                      )}
                    </form>
                  </div>
                </div>
                
                {feedback && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    className={`text-center py-2 px-10 rounded-full font-black uppercase tracking-[0.3em] self-center text-sm ${feedback === 'correct' ? 'text-green-400 bg-green-500/10 border border-green-500/20' : 'text-pink-500 bg-pink-500/10 border border-pink-500/20'}`}
                  >
                    {feedback === 'correct' ? "Punkt!" : "Inkorrekt!"}
                  </motion.div>
                )}
              </div>

              {/* Sidebar: Leaderboard */}
              <div className="col-span-12 lg:col-span-4 flex flex-col gap-8">
                <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 shadow-xl flex-1 flex flex-col">
                  <h3 className="text-xs font-black text-gray-500 uppercase tracking-[0.3em] mb-10 flex items-center gap-2">
                    <Users className="w-4 h-4" /> Leaderboard
                  </h3>
                  <div className="space-y-4 flex-1">
                    {party.players
                      .sort((a, b) => b.score - a.score)
                      .map((p, idx) => (
                        <div 
                          key={p.id} 
                          className={`flex items-center justify-between p-4 rounded-3xl transition-all duration-500 border ${p.id === currentPlayer?.id ? 'bg-purple-600/20 border-purple-500 ring-2 ring-purple-500/30' : 'bg-white/5 border-white/5'}`}
                        >
                          <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-full flex items-center justify-center font-black text-white shadow-lg ${idx === 0 ? 'bg-gradient-to-br from-yellow-400 to-orange-500' : p.id === currentPlayer?.id ? 'bg-purple-600 shadow-purple-500/50' : 'bg-gray-800'}`}>
                              {idx + 1}
                            </div>
                            <div>
                              <div className="font-bold flex items-center gap-2 text-white text-lg">
                                {p.name}
                                {p.id === currentPlayer?.id && (
                                  <span className="text-[9px] bg-green-500 text-black px-2 py-0.5 rounded-full font-black uppercase tracking-[0.1em] animate-pulse">Am Zug</span>
                                )}
                              </div>
                              <div className="text-[10px] text-gray-500 uppercase font-black tracking-widest">{p.score} Punkte gesammelt</div>
                            </div>
                          </div>
                          <div className="text-2xl font-black text-white italic">{p.score * 105}</div>
                        </div>
                      ))
                    }
                  </div>

                  {isHost && (
                    <button 
                      onClick={() => handleAction('next_round')}
                      className="mt-8 py-4 border border-purple-500/30 text-purple-400 hover:bg-purple-500/10 rounded-2xl font-black uppercase text-xs tracking-widest transition-all"
                    >
                      Thema wechseln
                    </button>
                  )}
                </div>

                {/* Footerish QR Area */}
                <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 flex flex-col items-center">
                  <div className="bg-white p-3 rounded-2xl mb-6 shadow-2xl transform rotate-3 hover:rotate-0 transition-transform">
                    <QRCodeSVG value={joinUrl} size={100} />
                  </div>
                  <p className="text-center text-sm font-black text-white uppercase tracking-widest">Share & Join</p>
                  <p className="text-center text-[10px] text-gray-500 mt-2 font-mono break-all px-4">{joinUrl}</p>
                </div>
              </div>
            </div>
          )}
        </AnimatePresence>
      </main>

      <footer className="h-14 bg-black/60 rounded-full px-10 border border-white/5 flex items-center justify-between z-10 mx-4 backdrop-blur-xl">
        <div className="flex gap-4">
          <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">
            <span className="w-2.5 h-2.5 rounded-full bg-green-500 shadow-[0_0_12px_rgba(34,197,94,0.8)] animate-pulse"></span>
            Server Status: Live & Bullish
          </div>
        </div>
        <div className="text-[10px] font-black text-gray-600 uppercase tracking-widest">
          {party.players.length} Spieler Online &bull; Geographie Edition &bull; V1.0
        </div>
      </footer>
    </div>
  );
}
