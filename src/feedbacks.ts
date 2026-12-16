// @ts-nocheck
function dropdown(id: string, label: string, choices: { id: string; label: string }[], fallback = '(empty)') {
	return {
		type: 'dropdown' as const,
		id,
		label,
		choices: choices.length > 0 ? choices : [{ id: '', label: fallback }],
		default: choices[0]?.id ?? '',
	}
}

function sid(self: any, name: string): string {
	return self.sanitizeId ? self.sanitizeId(name) : String(name).replace(/[^a-zA-Z0-9_-]/g, '_')
}

export function getFeedbacks(self: any) {
	const counters = self.getCounterChoices?.() || []
	const timers = self.getTimerChoices?.() || []
	return {
		counter_above: {
			type: 'boolean',
			name: 'Counter > value',
			description: 'True when the selected counter is above the given value',
			defaultStyle: { bgcolor: 0x00ff00, color: 0x000000 },
			options: [
				dropdown('name', 'Counter', counters),
				{ type: 'number', id: 'value', label: 'Value', default: 0, min: 0, max: 9999 },
			],
			callback: (feedback: any) => {
				const name = feedback.options.name
				const threshold = feedback.options.value
				const current = parseInt(String(self.getVariableValue?.(`counter_${sid(self, name)}`) || '0'), 10)
				return current > threshold
			},
		},
		timer_running: {
			type: 'boolean',
			name: 'Timer running',
			description: 'True when the selected timer is running (not 00:00)',
			defaultStyle: { bgcolor: 0x00ff00, color: 0x000000 },
			options: [dropdown('name', 'Timer', timers)],
			callback: (feedback: any) => {
				const name = feedback.options.name
				const time = self.getVariableValue?.(`timer_${sid(self, name)}`) || '00:00'
				return time !== '00:00' && time !== '00:00:00' && time !== ''
			},
		},
	}
}
