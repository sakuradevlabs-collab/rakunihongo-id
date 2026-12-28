import { STAGES, countByStage } from '../domain/schedule.js';
import { Ja } from './Japanese.jsx';
export const Stages = ({ queue, label }) => (
  <ol className="stages" aria-label={label}>
    {countByStage(queue).map((n, i) => (
      <li key={i}><strong>{n}</strong><Ja>{STAGES[i].name}</Ja><span className="days">{STAGES[i].days} hari</span></li>
    ))}
  </ol>
);
