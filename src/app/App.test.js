import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import QuizModal from '../components/QuizModal';
import { TranslationProvider } from './context/TranslationContext';

test('renders an electroplating quiz modal and allows answering', async () => {
  render(
    <TranslationProvider>
      <QuizModal isOpen={true} onClose={jest.fn()} experimentType="chlorousAcid" />
    </TranslationProvider>
  );

  expect(screen.getByText(/Electroplating Quiz/i)).toBeTruthy();
  expect(screen.getByText(/Question 1 of 5/i)).toBeTruthy();
  expect(screen.getByText(/In electroplating, the object to be coated/i)).toBeTruthy();

  await userEvent.click(screen.getByRole('button', { name: /Negative terminal \(cathode\)/i }));

  expect(screen.getByText(/Correct!/i)).toBeTruthy();
  expect(screen.getByRole('button', { name: /Next Question/i }).disabled).toBe(false);
});
