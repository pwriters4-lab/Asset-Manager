import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import { Toaster } from 'sonner';
import { MainApp } from './MainApp';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
        <Switch>
          <Route path="/" component={MainApp} />
          <Route component={() => <div className="flex h-screen items-center justify-center">Not Found</div>} />
        </Switch>
      </WouterRouter>
      <Toaster theme="light" position="top-right" richColors />
    </QueryClientProvider>
  );
}

export default App;