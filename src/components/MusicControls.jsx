import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, Volume2, VolumeX, Snowflake, SlidersHorizontal, X } from 'lucide-react';
import { MUSIC_TRACKS, SNOW_INTENSITY_OPTIONS } from '../data/christmasData';

export function MusicControls({
  isPlaying,
  isMuted,
  volume,
  trackId,
  snowIntensity,
  onTogglePlay,
  onToggleMute,
  onVolumeChange,
  onTrackChange,
  onSnowChange,
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="ambience-dock" aria-label="Music and snowfall controls">
      <AnimatePresence>
        {expanded && (
          <motion.div
            className="ambience-expanded glass-panel-gold"
            initial={{ opacity: 0, y: 14, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.94 }}
            transition={{ duration: 0.2 }}
          >
            <div className="ambience-row">
              <span style={{ fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#ffe08a' }}>
                Music Box
              </span>
              <button
                type="button"
                aria-label="Close ambience panel"
                onClick={() => setExpanded(false)}
                style={{ color: '#c8d7ee' }}
              >
                <X size={16} />
              </button>
            </div>

            <select
              className="ambience-track-select"
              value={trackId}
              onChange={(e) => onTrackChange(e.target.value)}
              aria-label="Select Christmas melody"
            >
              {MUSIC_TRACKS.map((track) => (
                <option key={track.id} value={track.id}>
                  {track.title}
                </option>
              ))}
            </select>

            <div className="ambience-row">
              <button
                type="button"
                className="btn-ghost"
                style={{ padding: '0.45rem 0.78rem', fontSize: '0.8rem' }}
                onClick={onTogglePlay}
              >
                {isPlaying ? <Pause size={14} /> : <Play size={14} />}
                <span>{isPlaying ? 'Pause' : 'Play'}</span>
              </button>

              <button
                type="button"
                aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                onClick={onToggleMute}
                style={{ color: isMuted ? '#ff7b86' : '#ffe08a' }}
              >
                {isMuted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </button>

              <input
                type="range"
                min="0"
                max="1"
                step="0.02"
                value={isMuted ? 0 : volume}
                onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                className="volume-slider"
                aria-label="Music volume"
              />
            </div>

            <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '0.7rem' }}>
              <div className="ambience-row" style={{ marginBottom: '0.5rem' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.76rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#ffe08a' }}>
                  <Snowflake size={13} />
                  Snowfall
                </span>
              </div>
              <div className="snow-pill-row">
                {SNOW_INTENSITY_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`snow-chip ${snowIntensity === opt.id ? 'active' : ''}`}
                    onClick={() => onSnowChange(opt.id)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="ambience-fab-row">
        <button
          type="button"
          className="ambience-fab"
          onClick={() => setExpanded((prev) => !prev)}
          aria-label="Open music and snowfall settings"
          title="Ambience & Snowfall Settings"
        >
          <SlidersHorizontal size={18} />
        </button>

        <button
          type="button"
          className={`ambience-fab ${isPlaying && !isMuted ? 'playing' : ''}`}
          onClick={onTogglePlay}
          aria-label={isPlaying ? 'Pause Christmas music' : 'Play Christmas music'}
          title={isPlaying ? 'Pause Music' : 'Play Music'}
        >
          {isPlaying ? <Pause size={19} /> : <Play size={19} style={{ marginLeft: 2 }} />}
        </button>

        <button
          type="button"
          className="ambience-fab"
          onClick={onToggleMute}
          aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
          title={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>
      </div>
    </div>
  );
}
