/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import HomeView from './components/HomeView';
import PartyView from './components/PartyView';

export default function App() {
  const [currentParty, setCurrentParty] = useState<{ code: string; isHost: boolean } | null>(null);

  useEffect(() => {
    // Basic persistence check (optional)
    const savedParty = localStorage.getItem('geo_current_party');
    if (savedParty) {
      setCurrentParty(JSON.parse(savedParty));
    }
  }, []);

  const handleEnterParty = (code: string, isHost: boolean) => {
    const partyInfo = { code, isHost };
    setCurrentParty(partyInfo);
    localStorage.setItem('geo_current_party', JSON.stringify(partyInfo));
  };

  const handleExitParty = () => {
    setCurrentParty(null);
    localStorage.removeItem('geo_current_party');
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="glow-bg">
        <div className="glow-circle-1"></div>
        <div className="glow-circle-2"></div>
      </div>
      <div className="container mx-auto px-4 relative z-10">
        {!currentParty ? (
          <HomeView onEnterParty={handleEnterParty} />
        ) : (
          <PartyView code={currentParty.code} onExit={handleExitParty} />
        )}
      </div>
    </div>
  );
}

