import { useState, useEffect } from 'react';

function getChristmasState() {
  const now = new Date();
  const month = now.getMonth();
  const date = now.getDate();

  if (month === 11 && date === 25) {
    return {
      isChristmasDay: true,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      year: now.getFullYear(),
      progress: 100,
    };
  }

  let targetYear = now.getFullYear();
  if (month === 11 && date > 25) {
    targetYear += 1;
  }

  const target = new Date(targetYear, 11, 25, 0, 0, 0, 0);
  const prevChristmas = new Date(targetYear - 1, 11, 25, 0, 0, 0, 0);
  const totalYearMs = target.getTime() - prevChristmas.getTime();
  const elapsedMs = now.getTime() - prevChristmas.getTime();
  const diff = Math.max(0, target.getTime() - now.getTime());

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  const progress = Math.min(100, Math.max(0, (elapsedMs / totalYearMs) * 100));

  return {
    isChristmasDay: false,
    days,
    hours,
    minutes,
    seconds,
    year: targetYear,
    progress,
  };
}

export function useCountdown() {
  const [countdown, setCountdown] = useState(getChristmasState);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(getChristmasState());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return countdown;
}
