import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, Clock, Bell } from 'lucide-react';
import type { Call } from '../backend';

interface EmployeeCallHistoryListProps {
  calls: Call[];
}

export default function EmployeeCallHistoryList({ calls }: EmployeeCallHistoryListProps) {
  const sortedCalls = [...calls].sort((a, b) => Number(b.timestamp) - Number(a.timestamp));

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'acknowledged':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'missed':
        return <XCircle className="w-5 h-5 text-red-600" />;
      case 'active':
        return <Clock className="w-5 h-5 text-amber-600" />;
      default:
        return <Clock className="w-5 h-5 text-gray-600" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'acknowledged':
        return <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">Acknowledged</Badge>;
      case 'missed':
        return <Badge variant="destructive">Missed</Badge>;
      case 'active':
        return <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-100">Active</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-3">
      {sortedCalls.map((call, index) => {
        const timestamp = new Date(Number(call.timestamp) / 1000000);
        const isGroup = call.callType.__kind__ === 'group';

        return (
          <Card key={index} className={call.status === 'missed' ? 'border-red-200 dark:border-red-900' : ''}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-amber-500/20 to-orange-500/20 rounded-full flex items-center justify-center">
                    <Bell className="w-5 h-5 text-amber-600" />
                  </div>
                  <div>
                    <div className="font-medium">
                      {isGroup ? 'Group Call' : 'Call from Admin'}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {timestamp.toLocaleDateString()} at {timestamp.toLocaleTimeString()}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {getStatusIcon(call.status)}
                  {getStatusBadge(call.status)}
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
