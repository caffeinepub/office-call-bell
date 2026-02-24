import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, Clock, Users } from 'lucide-react';
import type { Call, Employee } from '../backend';

interface CallHistoryTableProps {
  calls: Call[];
  employeeMap: Map<string, Employee>;
}

export default function CallHistoryTable({ calls, employeeMap }: CallHistoryTableProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'acknowledged':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'missed':
        return <XCircle className="w-4 h-4 text-red-600" />;
      case 'active':
        return <Clock className="w-4 h-4 text-amber-600" />;
      default:
        return <Clock className="w-4 h-4 text-gray-600" />;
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
    <div className="rounded-xl border border-border overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Recipient</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Time</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {calls.map((call, index) => {
            const isGroup = call.callType.__kind__ === 'group';
            const recipientPrincipal = isGroup 
              ? null 
              : call.callType.__kind__ === 'individual' 
                ? call.callType.individual.toString() 
                : null;
            const employee = recipientPrincipal ? employeeMap.get(recipientPrincipal) : null;
            const groupCount = isGroup && call.callType.__kind__ === 'group' ? call.callType.group.length : 0;
            const timestamp = new Date(Number(call.timestamp) / 1000000);

            return (
              <TableRow key={index}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    {isGroup ? (
                      <>
                        <Users className="w-4 h-4 text-muted-foreground" />
                        <span className="font-medium">Group Call ({groupCount} employees)</span>
                      </>
                    ) : (
                      <>
                        <div className="w-8 h-8 bg-gradient-to-br from-amber-500/20 to-orange-500/20 rounded-full flex items-center justify-center">
                          <span className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                            {employee?.name.charAt(0) || '?'}
                          </span>
                        </div>
                        <div>
                          <div className="font-medium">{employee?.name || 'Unknown'}</div>
                          <div className="text-xs text-muted-foreground">{employee?.email || ''}</div>
                        </div>
                      </>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{isGroup ? 'Group' : 'Individual'}</Badge>
                </TableCell>
                <TableCell>
                  <div className="text-sm">
                    <div>{timestamp.toLocaleDateString()}</div>
                    <div className="text-muted-foreground">{timestamp.toLocaleTimeString()}</div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    {getStatusIcon(call.status)}
                    {getStatusBadge(call.status)}
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
