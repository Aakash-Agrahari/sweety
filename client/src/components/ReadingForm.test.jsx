import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import ReadingForm from './ReadingForm.jsx';

afterEach(() => vi.restoreAllMocks());

function mockFetch(status, body) {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: status < 400, status, json: async () => body }));
}

test('shows the API error message when a rule fails', async () => {
  mockFetch(400, { error: 'Please enter a glucose value.' });
  render(<ReadingForm date="2026-10-15" editing={null} onSaved={() => {}} onCancel={() => {}} />);
  await userEvent.click(screen.getByRole('button', { name: 'Add reading' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Please enter a glucose value.');
});

test('sends the entered values and calls onSaved on success', async () => {
  mockFetch(201, { id: 1, date: '2026-10-15', slot: 'after_lunch', value: 132 });
  const onSaved = vi.fn();
  render(<ReadingForm date="2026-10-15" editing={null} onSaved={onSaved} onCancel={() => {}} />);
  await userEvent.selectOptions(screen.getByLabelText('Time slot'), 'after_lunch');
  await userEvent.type(screen.getByLabelText('Glucose (mg/dl)'), '132');
  await userEvent.click(screen.getByRole('button', { name: 'Add reading' }));
  expect(onSaved).toHaveBeenCalled();
  const sent = JSON.parse(fetch.mock.calls[0][1].body);
  expect(sent).toEqual({ date: '2026-10-15', slot: 'after_lunch', value: '132' });
});
