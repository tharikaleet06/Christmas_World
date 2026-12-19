import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Orbit,
  Star,
  Trophy,
  Compass,
  Volume2,
  VolumeX,
  Play,
  Pause,
  X,
} from 'lucide-react';
import { ACHIEVEMENTS } from '../data/multiverseData';

export function HoloHUD({
  activeWorldId,
  level,
  xp,
  levelProgress,
  stars,
  exploredCount,
  achievements,
  backendStatus,
  isPlaying,
  isMuted,
  onTogglePlay,
  onToggleMute,
  onReturnToUniverse,
}) {
  const [achOpen, setAchOpen] = useState(false);

  return (
    <>
      <header className="holo-hud" aria-label="AlgoMas Holographic Navigation HUD">
        <button
          type="button"
          className="hud-brand"
          onClick={onReturnToUniverse}
          title="Return to Multiverse Hub"
        >
          <Orbit size={19} color="#38bdf8" />
          <span>ALGOMAS</span>
        </button>

        <div className="hud-stats">
          <div className="hud-pill hud-xp-wrap" title={`${xp} total XP`}>
            <span style={{ color: '#ffe38a' }}>LVL {level}</span>
            <div className="hud-xp-bar">
              <div className="hud-xp-fill" style={{ width: `${levelProgress}%` }} />
            </div>
            <span>{xp} XP</span>
          </div>

          <div className="hud-pill" title="Collected Golden Stars">
            <Star size={13} color="#ffe38a" fill="#ffe38a" />
            <span>{stars}</span>
          </div>

          <div className="hud-pill" title="Worlds Explored">
            <Compass size={13} color="#38bdf8" />
            <span>{exploredCount}/7</span>
          </div>

          <div
            className="hud-pill"
            title={
              backendStatus.online
                ? `Connected to Spring Boot API • Gemini: ${backendStatus.geminiConfigured ? 'Live' : 'Offline Fallback'}`
                : 'Guest Mode (LocalStorage persistence)'
            }
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                background: backendStatus.online ? '#34d399' : '#f5c542',
                boxShadow: backendStatus.online ? '0 0 8px #34d399' : '0 0 8px #f5c542',
              }}
            />
            <span>{backendStatus.online ? 'SYNCED' : 'GUEST'}</span>
          </div>
        </div>

        <div className="hud-actions">
          <button
            type="button"
            className="hud-btn"
            onClick={() => setAchOpen(true)}
            aria-label="View achievements"
          >
            <Trophy size={14} color="#ffe38a" />
            <span>{achievements.length}/{ACHIEVEMENTS.length}</span>
          </button>

          <button
            type="button"
            className="hud-btn"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause music' : 'Play music'}
          >
            {isPlaying ? <Pause size={14} /> : <Play size={14} />}
          </button>

          <button
            type="button"
            className="hud-btn"
            onClick={onToggleMute}
            aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
          >
            {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
          </button>

          {activeWorldId && (
            <button
              type="button"
              className="hud-btn gold"
              onClick={onReturnToUniverse}
            >
              <Orbit size={14} />
              <span>Universe</span>
            </button>
          )}
        </div>
      </header>

      {/* Achievements Modal */}
      <AnimatePresence>
        {achOpen && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setAchOpen(false)}
          >
            <motion.div
              className="wrap-modal-card glass-panel-gold"
              initial={{ opacity: 0, scale: 0.9, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="Voyager Achievements"
            >
              <button
                type="button"
                aria-label="Close achievements"
                onClick={() => setAchOpen(false)}
                style={{ position: 'absolute', top: 16, right: 16, color: '#c8d7ee' }}
              >
                <X size={20} />
              </button>

              <h2 className="section-title" style={{ fontSize: '1.65rem', marginBottom: '0.25rem' }}>
                Voyager Achievements
              </h2>
              <p style={{ fontSize: '0.86rem', color: '#c8d7ee' }}>
                Level {level} • {xp} XP • {stars} Golden Stars • {exploredCount}/7 Worlds Explored
              </p>

              <div className="ach-grid">
                {ACHIEVEMENTS.map((ach) => {
                  const unlocked = achievements.includes(ach.id);
                  return (
                    <div key={ach.id} className={`ach-item ${unlocked ? 'unlocked' : ''}`}>
                      <span style={{ fontSize: '1.5rem' }}>{ach.icon}</span>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.86rem', color: unlocked ? '#ffe38a' : '#dbeafe' }}>
                          {ach.title}
                        </div>
                        <div style={{ fontSize: '0.76rem', color: '#b7c9e2' }}>{ach.desc}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
