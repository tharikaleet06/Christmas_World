import { useState, useEffect, useCallback } from 'react';
import { XP_PER_LEVEL } from '../data/multiverseData';
import { checkBackendHealth, syncProgressToBackend } from '../utils/apiClient';
import { soundEngine } from '../utils/soundEngine';

const STORAGE_KEY = 'algomas-player-progress-v1';

function getDefaultProgress() {
  return {
    playerId: `voyager-${Math.random().toString(36).slice(2, 10)}`,
    displayName: 'Star Voyager',
    xp: 0,
    stars: 0,
    exploredWorlds: [],
    achievements: [],
  };
}

export function usePlayerProgress(showToast) {
  const [progress, setProgress] = useState(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) return { ...getDefaultProgress(), ...JSON.parse(saved) };
    } catch {
      // Ignore storage errors
    }
    return getDefaultProgress();
  });

  const [backendStatus, setBackendStatus] = useState({
    online: false,
    geminiConfigured: false,
  });

  useEffect(() => {
    checkBackendHealth().then(setBackendStatus);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage errors
    }

    if (backendStatus.online) {
      const level = Math.floor(progress.xp / XP_PER_LEVEL) + 1;
      syncProgressToBackend(progress.playerId, { ...progress, level });
    }
  }, [progress, backendStatus.online]);

  const awardProgress = useCallback(
    ({ xp = 0, star = 0, worldId = null, achievementId = null, label = null }) => {
      setProgress((prev) => {
        const nextXp = prev.xp + xp;
        const oldLevel = Math.floor(prev.xp / XP_PER_LEVEL) + 1;
        const newLevel = Math.floor(nextXp / XP_PER_LEVEL) + 1;

        const exploredSet = new Set(prev.exploredWorlds);
        if (worldId) exploredSet.add(worldId);

        const achSet = new Set(prev.achievements);
        const newlyUnlocked = [];
        if (achievementId && !achSet.has(achievementId)) {
          achSet.add(achievementId);
          newlyUnlocked.push(achievementId);
        }
        if (exploredSet.size >= 7 && !achSet.has('explorer_all')) {
          achSet.add('explorer_all');
          newlyUnlocked.push('explorer_all');
        }

        if (newLevel > oldLevel) {
          soundEngine.playStarPlaced();
          showToast?.(`⚡ LEVEL UP! You reached Voyager Level ${newLevel}!`);
        } else if (newlyUnlocked.length > 0 && label) {
          soundEngine.playChime([659.25, 880, 1174.66], 0.06);
          showToast?.(`🏆 ${label}`);
        } else if (label && xp > 0) {
          showToast?.(label);
        }

        return {
          ...prev,
          xp: nextXp,
          stars: prev.stars + star,
          exploredWorlds: Array.from(exploredSet),
          achievements: Array.from(achSet),
        };
      });
    },
    [showToast]
  );

  const level = Math.floor(progress.xp / XP_PER_LEVEL) + 1;
  const levelProgress = ((progress.xp % XP_PER_LEVEL) / XP_PER_LEVEL) * 100;

  return {
    progress,
    level,
    levelProgress,
    backendStatus,
    awardProgress,
  };
}
