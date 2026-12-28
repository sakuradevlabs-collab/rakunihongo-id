import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

const ProgressContext = createContext(null);
export const useProgress = () => useContext(ProgressContext);

export function ProgressProvider({ repository, children }) {
  const [progress, setProgress] = useState(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const latest = useRef(null);

  const show = value => { latest.current = value; setProgress(value); };

  useEffect(() => {
    let active = true;
    const reload = () => repository.load().then(value => { if (active) show(value); });
    reload();
    const stop = repository.subscribe(reload);
    return () => { active = false; stop(); };
  }, [repository]);

  // change: (progres lama) => progres baru
  const update = useCallback(change => {
    const next = change(latest.current);
    show(next);
    repository.save(next).then(() => setSaveFailed(false), () => setSaveFailed(true));
  }, [repository]);

  if (!progress) return <p className="boot">Memuat progres belajar…</p>;
  return <ProgressContext value={{ progress, update, saveFailed }}>{children}</ProgressContext>;
}
