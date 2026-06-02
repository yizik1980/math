import { useSignals } from '@preact/signals-react/runtime';
import { currentView } from './signals/appSignals.js';
import { Home } from './components/Home.jsx';
import { Quiz } from './components/Quiz.jsx';
import { Results } from './components/Results.jsx';

export default function App() {
  useSignals();
  const view = currentView.value;

  return (
    <div className="app">
      {view === 'home' && <Home />}
      {view === 'quiz' && <Quiz />}
      {view === 'results' && <Results />}
    </div>
  );
}
