import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useUserRole } from '../hooks/useUserRole';
import { useNavigate } from '@tanstack/react-router';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Bell } from 'lucide-react';

export default function LandingPage() {
  const { identity, login, isLoggingIn } = useInternetIdentity();
  const { data: role, isLoading: roleLoading } = useUserRole();
  const navigate = useNavigate();

  useEffect(() => {
    if (identity && role && !roleLoading) {
      if (role === 'admin') {
        navigate({ to: '/admin' });
      } else if (role === 'user') {
        navigate({ to: '/employee' });
      }
    }
  }, [identity, role, roleLoading, navigate]);

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4">
      <div className="max-w-2xl w-full text-center space-y-8">
        <div className="flex justify-center mb-8">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-br from-amber-500/20 to-orange-500/20 blur-3xl rounded-full"></div>
            <div className="relative bg-gradient-to-br from-amber-500 to-orange-600 p-8 rounded-3xl shadow-2xl">
              <Bell className="w-20 h-20 text-white" />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
            Office Call Bell
          </h1>
          <p className="text-xl text-muted-foreground max-w-lg mx-auto">
            Instant communication for your office. Call employees individually or in groups with a single tap.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-8">
          <Button
            size="lg"
            onClick={login}
            disabled={isLoggingIn}
            className="bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white px-8 py-6 text-lg rounded-full shadow-lg hover:shadow-xl transition-all"
          >
            {isLoggingIn ? 'Connecting...' : 'Get Started'}
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12">
          <div className="p-6 rounded-2xl bg-card border border-border">
            <div className="w-12 h-12 bg-gradient-to-br from-amber-500/20 to-orange-500/20 rounded-xl flex items-center justify-center mb-4 mx-auto">
              <Bell className="w-6 h-6 text-amber-600" />
            </div>
            <h3 className="font-semibold text-lg mb-2">Instant Alerts</h3>
            <p className="text-sm text-muted-foreground">
              Full-screen visual and audio alerts ensure employees never miss a call
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-card border border-border">
            <div className="w-12 h-12 bg-gradient-to-br from-amber-500/20 to-orange-500/20 rounded-xl flex items-center justify-center mb-4 mx-auto">
              <Bell className="w-6 h-6 text-amber-600" />
            </div>
            <h3 className="font-semibold text-lg mb-2">Group Calling</h3>
            <p className="text-sm text-muted-foreground">
              Call multiple employees simultaneously with one tap
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-card border border-border">
            <div className="w-12 h-12 bg-gradient-to-br from-amber-500/20 to-orange-500/20 rounded-xl flex items-center justify-center mb-4 mx-auto">
              <Bell className="w-6 h-6 text-amber-600" />
            </div>
            <h3 className="font-semibold text-lg mb-2">Call History</h3>
            <p className="text-sm text-muted-foreground">
              Track all calls with timestamps and acknowledgment status
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
