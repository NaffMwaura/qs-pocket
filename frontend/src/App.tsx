import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from '../src/shared/lib/index';
import { AppRoutes } from '../src/app/router';

export function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;