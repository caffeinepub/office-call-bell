import { useUserRole } from '../hooks/useUserRole';
import { useCallPolling } from '../hooks/useCallPolling';
import { useEmployeeCallHistory } from '../hooks/useQueries';
import IncomingCallAlert from '../components/IncomingCallAlert';
import EmployeeCallHistoryList from '../components/EmployeeCallHistoryList';
import { Bell, History } from 'lucide-react';

export default function EmployeeDashboard() {
  const { data: role, isLoading: roleLoading } = useUserRole();
  const { incomingCall, isPolling } = useCallPolling();
  const { data: callHistory, isLoading: historyLoading } = useEmployeeCallHistory();

  if (roleLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (role === 'admin') {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="text-center py-16">
          <Bell className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-xl font-semibold mb-2">Admin Account</h3>
          <p className="text-muted-foreground">
            You're logged in as an admin. Use the admin dashboard to manage employees and make calls.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      {incomingCall && <IncomingCallAlert call={incomingCall} />}

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-3xl font-bold">My Dashboard</h1>
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${isPolling ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
              <span className="text-sm text-muted-foreground">
                {isPolling ? 'Online' : 'Offline'}
              </span>
            </div>
          </div>
          <p className="text-muted-foreground">You'll receive alerts when admin calls you</p>
        </div>

        <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-8 mb-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center">
              <Bell className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-semibold">Ready to Receive Calls</h2>
              <p className="text-sm text-muted-foreground">Keep this tab open to receive instant alerts</p>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            When admin calls you, you'll see a full-screen alert with sound. Make sure your volume is on!
          </p>
        </div>

        <div className="mb-4 flex items-center gap-2">
          <History className="w-5 h-5 text-muted-foreground" />
          <h2 className="text-xl font-semibold">Call History</h2>
        </div>

        {historyLoading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-20 bg-card border border-border rounded-lg animate-pulse"></div>
            ))}
          </div>
        ) : !callHistory || callHistory.length === 0 ? (
          <div className="text-center py-12 bg-card border border-border rounded-xl">
            <History className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
            <p className="text-muted-foreground">No calls yet</p>
          </div>
        ) : (
          <EmployeeCallHistoryList calls={callHistory} />
        )}
      </div>
    </>
  );
}
