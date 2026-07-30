import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import api from '../api';
import { useAuth } from './AuthContext';

const TimerContext = createContext(null);

export function TimerProvider({ children }) {
  const { setUser } = useAuth();
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [running]);

  const start = () => setRunning(true);
  const pause = () => setRunning(false);
  const reset = () => {
    setRunning(false);
    setSeconds(0);
  };

  const save = useCallback(
    async (type = 'timer') => {
      if (seconds < 1) return null;
      try {
        const { data } = await api.post('/sessions', { durationSeconds: seconds, type });
        if (data.user) setUser(data.user);
        toast.success(`Session saved · +${data.pointsAwarded} pts`);
        reset();
        return data.session;
      } catch {
        toast.error('Could not save session');
        return null;
      }
    },
    [seconds, setUser]
  );

  return (
    <TimerContext.Provider value={{ seconds, running, start, pause, reset, save }}>
      {children}
    </TimerContext.Provider>
  );
}

export function useTimer() {
  return useContext(TimerContext);
}
