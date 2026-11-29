import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Controls from './Controls';

describe('Controls', () => {
	it('renders Iniciar when paused and calls onStart on click', () => {
		const onStart = vi.fn();
		render(
			<Controls
				isRunning={false}
				onStart={onStart}
				onPause={vi.fn()}
				onReset={vi.fn()}
				onNext={vi.fn()}
			/>
		);

		fireEvent.click(screen.getByRole('button', { name: 'Iniciar' }));
		expect(onStart).toHaveBeenCalledTimes(1);
	});

	it('renders Pausar when running and calls onPause, onReset, and onNext', () => {
		const onPause = vi.fn();
		const onReset = vi.fn();
		const onNext = vi.fn();
		render(
			<Controls
				isRunning={true}
				onStart={vi.fn()}
				onPause={onPause}
				onReset={onReset}
				onNext={onNext}
			/>
		);

		fireEvent.click(screen.getByRole('button', { name: 'Pausar' }));
		fireEvent.click(screen.getByRole('button', { name: 'Reiniciar' }));
		fireEvent.click(screen.getByRole('button', { name: 'Siguiente fase' }));

		expect(onPause).toHaveBeenCalledTimes(1);
		expect(onReset).toHaveBeenCalledTimes(1);
		expect(onNext).toHaveBeenCalledTimes(1);
	});
});
