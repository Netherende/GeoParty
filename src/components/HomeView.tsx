import { useState } from 'react';
import { motion } from 'motion/react';
import { Map, Users, ArrowRight } from 'lucide-react';
import { generateId } from '@/src/lib/utils.ts';

interface HomeViewProps {
  onEnterParty: (code: string, isHost: boolean) => void;
}

export default function HomeView({ onEnterParty }: HomeViewProps) {
  const [name, setName] = useState('');
  const [joinCode, setJoinCode] = useState('');

  const handleCreate = async () => {
    if (!name) return alert('Bitte Namen eingeben!');
    const code = generateId(4);
    const playerId = generateId(8);
    localStorage.setItem('geo_player_id', playerId);
    localStorage.setItem('geo_player_name', name);

    try {
      const res = await fetch(`/api/party/${code}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'create', playerId, playerName: name })
      });
      
      if (res.ok) {
          onEnterParty(code, true);
      } else {
          const errData = await res.json();
          alert(`Fehler beim Erstellen: ${errData.error || res.statusText}`);
      }
    } catch (err) {
      console.error("Create error", err);
      alert("Verbindung zum Server fehlgeschlagen. Läuft der Server?");
    }
  };

  const handleJoin = async () => {
    if (!name || !joinCode) return alert('Bitte Namen und Code eingeben!');
    const playerId = generateId(8);
    const code = joinCode.toUpperCase();
    localStorage.setItem('geo_player_id', playerId);
    localStorage.setItem('geo_player_name', name);

    try {
      const res = await fetch(`/api/party/${code}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'join', playerId, playerName: name })
      });
      
      if (res.ok) {
          onEnterParty(code, false);
      } else {
          const errData = await res.json();
          alert(`Beitritt fehlgeschlagen: ${errData.error || 'Party nicht gefunden'}`);
      }
    } catch (err) {
      console.error("Join error", err);
      alert("Verbindung zum Server fehlgeschlagen.");
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-md mx-auto mt-20 glass-panel rounded-[2.5rem] p-10 relative overflow-hidden shadow-2xl"
      id="home-view"
    >
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 to-pink-500"></div>
      
      <div className="text-center mb-12 relative z-10">
        <motion.div 
          animate={{ scale: [1, 1.05, 1], rotate: [0, 2, -2, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="inline-block p-5 rounded-3xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-white/10 mb-6"
        >
          <Map className="w-12 h-12 text-purple-400" />
        </motion.div>
        <h1 className="text-5xl font-black tracking-tighter gradient-text uppercase mb-2">
          GeoParty
        </h1>
        <p className="text-gray-500 font-bold uppercase tracking-[0.2em] text-xs">Geography Edition &bull; V1.0</p>
      </div>

      <div className="space-y-8 relative z-10">
        <div className="group">
          <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 block px-2">Dein Spielername</label>
          <input 
            type="text" 
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-purple-500/50 transition-all font-bold text-lg placeholder:text-gray-800"
            placeholder="Globetrotter"
            id="player-name-input"
          />
        </div>

        <div className="pt-2">
          <button 
            onClick={handleCreate}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-black py-4 px-4 rounded-2xl flex items-center justify-center gap-3 transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-xl shadow-purple-900/40 uppercase tracking-widest text-sm"
            id="create-party-btn"
          >
            <Users className="w-5 h-5" />
            Party erstellen
          </button>
        </div>

        <div className="relative flex items-center py-2">
          <div className="flex-grow border-t border-white/5"></div>
          <span className="flex-shrink-0 mx-4 text-gray-700 text-[10px] font-black uppercase tracking-widest">BEITRETEN</span>
          <div className="flex-grow border-t border-white/5"></div>
        </div>

        <div className="flex gap-3">
          <input 
            type="text" 
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            maxLength={4}
            className="w-full bg-black/40 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-purple-500/50 transition-all uppercase text-center font-black tracking-[0.3em] text-lg placeholder:text-gray-900"
            placeholder="CODE"
            id="join-code-input"
          />
          <button 
            onClick={handleJoin}
            className="bg-white text-black hover:bg-gray-200 font-black px-6 rounded-2xl flex items-center justify-center transition-all shadow-xl shadow-black/40"
            id="join-party-btn"
          >
            <ArrowRight className="w-6 h-6" />
          </button>
        </div>
      </div>
      
      <div className="mt-12 text-center text-[10px] text-gray-600 font-bold uppercase tracking-[0.2em] border-t border-white/5 pt-6">
        &copy; 2026 GEOPARTY INC.
      </div>
    </motion.div>
  );
}
