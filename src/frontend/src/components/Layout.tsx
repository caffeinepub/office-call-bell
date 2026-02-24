import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useUserRole } from '../hooks/useUserRole';
import { useNavigate, useRouterState } from '@tanstack/react-router';
import LoginButton from './LoginButton';
import ThemeToggle from './ThemeToggle';
import { Button } from '@/components/ui/button';
import { Bell, LayoutDashboard, History } from 'lucide-react';
import { SiCoffeescript } from 'react-icons/si';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { identity } = useInternetIdentity();
  const { data: role } = useUserRole();
  const navigate = useNavigate();
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  const isAuthenticated = !!identity;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate({ to: '/' })}
              className="flex items-center gap-3 hover:opacity-80 transition-opacity"
            >
              <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center">
                <Bell className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold hidden sm:inline">Office Call Bell</span>
            </button>

            <div className="flex items-center gap-2">
              {isAuthenticated && role === 'admin' && (
                <>
                  <Button
                    variant={currentPath === '/admin' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => navigate({ to: '/admin' })}
                    className={currentPath === '/admin' ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white' : ''}
                  >
                    <LayoutDashboard className="w-4 h-4 mr-2" />
                    <span className="hidden sm:inline">Dashboard</span>
                  </Button>
                  <Button
                    variant={currentPath === '/admin/history' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => navigate({ to: '/admin/history' })}
                    className={currentPath === '/admin/history' ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white' : ''}
                  >
                    <History className="w-4 h-4 mr-2" />
                    <span className="hidden sm:inline">History</span>
                  </Button>
                </>
              )}
              <ThemeToggle />
              <LoginButton />
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {children}
      </main>

      <footer className="border-t border-border bg-card/50 backdrop-blur-sm mt-auto">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
            <p>© {new Date().getFullYear()} Office Call Bell. All rights reserved.</p>
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== 'undefined' ? window.location.hostname : 'office-call-bell')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:text-foreground transition-colors"
            >
              Built with <SiCoffeescript className="w-4 h-4 text-amber-600" /> using caffeine.ai
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
