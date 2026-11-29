import { useState } from 'react';

export default function TaskList({
	tasks,
	activeTaskId,
	onAdd,
	onToggle,
	onRemove,
	onSelect,
	onClearCompleted,
}) {
	const [title, setTitle] = useState('');
	const [target, setTarget] = useState(1);

	const handleSubmit = (e) => {
		e.preventDefault();
		if (!title.trim()) return;
		onAdd(title, target);
		setTitle('');
		setTarget(1);
	};

	const hasCompleted = tasks.some((t) => t.completed);

	return (
		<div className="card tasks-card">
			<div className="row space-between">
				<h3>Tareas</h3>
				{hasCompleted && (
					<button type="button" className="btn btn--sm subtle" onClick={onClearCompleted}>
						Limpiar completadas
					</button>
				)}
			</div>

			<form className="task-form" onSubmit={handleSubmit}>
				<input
					type="text"
					className="task-input"
					placeholder="¿En qué vas a trabajar?"
					value={title}
					onChange={(e) => setTitle(e.target.value)}
					aria-label="Nueva tarea"
				/>
				<input
					type="number"
					className="task-target-input"
					min="1"
					max="20"
					value={target}
					onChange={(e) => setTarget(Math.max(1, Number(e.target.value) || 1))}
					title="Pomodoros estimados"
					aria-label="Pomodoros estimados"
				/>
				<button type="submit" className="btn btn--md btn--primary">
					Agregar
				</button>
			</form>

			<ul className="task-list">
				{tasks.map((task) => {
					const isActive = task.id === activeTaskId;
					return (
						<li
							key={task.id}
							className={`task-item${isActive ? ' is-active' : ''}${task.completed ? ' is-completed' : ''}`}
						>
							<input
								type="checkbox"
								checked={task.completed}
								onChange={() => onToggle(task.id)}
								aria-label={`Marcar ${task.title} como completada`}
							/>
							<button
								type="button"
								className="task-select"
								onClick={() => onSelect(task.id)}
								title={isActive ? 'Tarea activa' : 'Seleccionar como tarea activa'}
							>
								<span className="task-title">{task.title}</span>
								<span className="task-count">
									{task.completedPomodoros || 0}/{task.targetPomodoros || 1}
								</span>
							</button>
							<button
								type="button"
								className="btn btn--sm btn--ghost task-delete"
								onClick={() => onRemove(task.id)}
								aria-label={`Eliminar ${task.title}`}
							>
								×
							</button>
						</li>
					);
				})}
				{tasks.length === 0 && (
					<li className="task-empty">Sin tareas aún. Agrega una para enfocar tu sesión.</li>
				)}
			</ul>
		</div>
	);
}
