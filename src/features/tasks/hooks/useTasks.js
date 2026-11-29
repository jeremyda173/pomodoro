import { useCallback, useMemo } from 'react';
import { useLocalStorage } from '../../../shared/hooks/useLocalStorage';

export function useTasks() {
	const [tasks, setTasks] = useLocalStorage('pomodoro_tasks', []);
	const [activeTaskId, setActiveTaskId] = useLocalStorage('pomodoro_active_task_id', null);

	const addTask = useCallback((title, targetPomodoros = 1) => {
		const trimmed = title.trim();
		if (!trimmed) return;
		const newTask = {
			id: crypto.randomUUID(),
			title: trimmed,
			completed: false,
			completedPomodoros: 0,
			targetPomodoros: Math.max(1, Number(targetPomodoros) || 1),
			createdAt: Date.now(),
		};
		setTasks((prev) => [newTask, ...prev]);
		setActiveTaskId((current) => current || newTask.id);
	}, [setTasks, setActiveTaskId]);

	const toggleTask = useCallback((id) => {
		setTasks((prev) =>
			prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
		);
	}, [setTasks]);

	const removeTask = useCallback((id) => {
		setTasks((prev) => prev.filter((t) => t.id !== id));
		setActiveTaskId((current) => (current === id ? null : current));
	}, [setTasks, setActiveTaskId]);

	const selectTask = useCallback((id) => {
		setActiveTaskId((current) => (current === id ? null : id));
	}, [setActiveTaskId]);

	const incrementActiveTask = useCallback(() => {
		if (!activeTaskId) return;
		setTasks((prev) =>
			prev.map((t) =>
				t.id === activeTaskId
					? { ...t, completedPomodoros: (t.completedPomodoros || 0) + 1 }
					: t
			)
		);
	}, [activeTaskId, setTasks]);

	const clearCompleted = useCallback(() => {
		setTasks((prev) => prev.filter((t) => !t.completed));
	}, [setTasks]);

	const activeTask = useMemo(
		() => tasks.find((t) => t.id === activeTaskId) || null,
		[tasks, activeTaskId]
	);

	return {
		tasks,
		activeTaskId,
		activeTask,
		addTask,
		toggleTask,
		removeTask,
		selectTask,
		incrementActiveTask,
		clearCompleted,
	};
}
