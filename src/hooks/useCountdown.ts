import { useState, useEffect, useCallback } from 'react';

interface CountdownResult {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isLive: boolean;
  isOver: boolean;
}

export function useCountdown(targetDate: Date, endDate?: Date): CountdownResult {
  const calculateTimeLeft = useCallback((): CountdownResult => {
    const now = new Date().getTime();
    const target = targetDate.getTime();
    const end = endDate?.getTime();

    if (end && now > end) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, isLive: false, isOver: true };
    }
    if (now >= target) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, isLive: true, isOver: false };
    }

    const diff = target - now;
    return {
      days: Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
      minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
      seconds: Math.floor((diff % (1000 * 60)) / 1000),
      isLive: false,
      isOver: false,
    };
  }, [targetDate, endDate]);

  const [timeLeft, setTimeLeft] = useState<CountdownResult>(calculateTimeLeft);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);
    return () => clearInterval(timer);
  }, [calculateTimeLeft]);

  return timeLeft;
}
