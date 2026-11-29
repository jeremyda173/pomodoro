import { useMemo, useState } from 'react';
import WeeklyChart from './WeeklyChart';
import { getDayBounds, getMondayDayIndex, getStartOfWeek } from '../utils/dateUtils';

const SESSION_LABELS = {
    work: 'Trabajo',
    short: 'Descanso corto',
    long: 'Descanso largo',
};

function formatDate(ts) {
    const d = new Date(ts);
    return d.toLocaleString();
}

export default function Stats({ stats, onClear }) {
    const [selectedIdx, setSelectedIdx] = useState(() => getMondayDayIndex(new Date()));
    const [confirmClear, setConfirmClear] = useState(false);
    const start = getStartOfWeek(new Date());
    const { dayStart, dayEnd } = getDayBounds(start, selectedIdx);
    const dayStartTs = dayStart.getTime();
    const dayEndTs = dayEnd.getTime();

    const daySessions = useMemo(() => (stats.sessions || []).filter((s) => {
        if (!s.completedAt) return false;
        const ts = new Date(s.completedAt).getTime();
        return ts >= dayStartTs && ts < dayEndTs;
    }), [stats.sessions, dayStartTs, dayEndTs]);

    const workSessions = useMemo(() => daySessions.filter((s) => s.type === 'work'), [daySessions]);
    const workCount = workSessions.length;
    const workMinutes = Math.round(workSessions.reduce((sum, s) => sum + (s.durationMs || 0), 0) / 60000);

    const handleExport = () => {
        const payload = JSON.stringify(stats.sessions || [], null, 2);
        const blob = new Blob([payload], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `pomodoro-stats-${new Date().toISOString().slice(0, 10)}.json`;
        link.click();
        URL.revokeObjectURL(url);
    };
	return (
		<div className="card">
			<div className="row space-between">
				<h3>Estadísticas</h3>
				{!confirmClear ? (
					<div className="btn-group">
						<button
							type="button"
							className="btn btn--sm btn--ghost"
							disabled={(stats.sessions || []).length === 0}
							onClick={handleExport}
						>
							Exportar
						</button>
						<button
							type="button"
							className="btn btn--sm subtle"
							disabled={(stats.sessions || []).length === 0}
							onClick={() => setConfirmClear(true)}
						>
							Borrar historial
						</button>
					</div>
				) : (
					<div className="btn-group">
						<button
							type="button"
							className="btn btn--sm btn--danger"
							onClick={() => {
								onClear();
								setConfirmClear(false);
							}}
						>
							Confirmar
						</button>
						<button
							type="button"
							className="btn btn--sm btn--ghost"
							onClick={() => setConfirmClear(false)}
						>
							Cancelar
						</button>
					</div>
				)}
			</div>
            <WeeklyChart sessions={stats.sessions} selectedIndex={selectedIdx} onSelect={setSelectedIdx} />
            <div className="stats-counters">
				<div className="stat-card">
					<div className="stat-icon">✓</div>
					<div className="stat-value">{workCount}</div>
					<div className="stat-label">Sesiones completadas</div>
				</div>
				<div className="stat-card">
					<div className="stat-icon">⏱</div>
					<div className="stat-value">{workMinutes}m</div>
					<div className="stat-label">Trabajo total</div>
				</div>
			</div>
			<div className="table-wrap">
				<table className="stats-table">
					<thead>
						<tr>
							<th>Tipo</th>
							<th>Duración</th>
							<th>Completado</th>
						</tr>
					</thead>
					<tbody>
                        {daySessions.slice(0, 20).map((s) => (
							<tr key={s.id}>
								<td>{SESSION_LABELS[s.type] || s.type}</td>
								<td>{Math.round((s.durationMs || 0) / 60000)} min</td>
								<td>{formatDate(s.completedAt)}</td>
							</tr>
						))}
                        {daySessions.length === 0 && (
							<tr>
								<td colSpan={3} style={{ textAlign: 'center', opacity: 0.7 }}>Sin datos aún</td>
							</tr>
						)}
					</tbody>
				</table>
			</div>
		</div>
	);
}


