import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Timer from './Timer';

describe('Timer', () => {
	it('renders phase label, formatted time, and cycle indicator', () => {
		render(
			<Timer
				phase="work"
				formattedTime="25:00"
				progress={0.5}
				completedWorkIntervals={1}
				intervalsBeforeLongBreak={4}
			/>
		);

		expect(screen.getByText('Trabajo')).toBeInTheDocument();
		expect(screen.getByText('25:00')).toBeInTheDocument();
		expect(screen.getByText('Ciclo 2 de 4')).toBeInTheDocument();
	});

	it('renders Descanso largo label when in long break phase', () => {
		render(
			<Timer
				phase="long"
				formattedTime="15:00"
				progress={0}
				completedWorkIntervals={4}
				intervalsBeforeLongBreak={4}
			/>
		);

		expect(screen.getAllByText('Descanso largo').length).toBeGreaterThanOrEqual(1);
		expect(screen.getByText('15:00')).toBeInTheDocument();
	});
});
