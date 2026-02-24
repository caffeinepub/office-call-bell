import { useMemo, useState } from 'react';
import { useAdminCallHistory } from '../hooks/useQueries';
import { useUserRole } from '../hooks/useUserRole';
import { useEmployees } from '../hooks/useEmployees';
import AccessDeniedScreen from '../components/AccessDeniedScreen';
import CallHistoryTable from '../components/CallHistoryTable';
import CallHistoryFilters from '../components/CallHistoryFilters';
import { History } from 'lucide-react';

export default function AdminCallHistory() {
  const { data: role, isLoading: roleLoading } = useUserRole();
  const { data: calls, isLoading: callsLoading } = useAdminCallHistory();
  const { employees } = useEmployees();

  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [filterStatus, setFilterStatus] = useState<'all' | 'acknowledged' | 'missed' | 'active'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const employeeMap = useMemo(() => {
    if (!employees) return new Map();
    return new Map(employees.map(([p, e]) => [p.toString(), e]));
  }, [employees]);

  const filteredAndSortedCalls = useMemo(() => {
    if (!calls) return [];

    let filtered = calls.filter(call => {
      if (filterStatus !== 'all' && call.status !== filterStatus) {
        return false;
      }

      if (searchTerm) {
        const recipientPrincipal = call.callType.__kind__ === 'individual' 
          ? call.callType.individual.toString()
          : '';
        const employee = employeeMap.get(recipientPrincipal);
        if (employee) {
          const matchesName = employee.name.toLowerCase().includes(searchTerm.toLowerCase());
          const matchesEmail = employee.email.toLowerCase().includes(searchTerm.toLowerCase());
          if (!matchesName && !matchesEmail) return false;
        }
      }

      return true;
    });

    return filtered.sort((a, b) => {
      const timeA = Number(a.timestamp);
      const timeB = Number(b.timestamp);
      return sortOrder === 'asc' ? timeA - timeB : timeB - timeA;
    });
  }, [calls, sortOrder, filterStatus, searchTerm, employeeMap]);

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

  if (role !== 'admin') {
    return <AccessDeniedScreen />;
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Call History</h1>
        <p className="text-muted-foreground">View and track all calls made to employees</p>
      </div>

      <CallHistoryFilters
        sortOrder={sortOrder}
        onSortOrderChange={setSortOrder}
        filterStatus={filterStatus}
        onFilterStatusChange={setFilterStatus}
        searchTerm={searchTerm}
        onSearchTermChange={setSearchTerm}
      />

      {callsLoading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="h-16 bg-card border border-border rounded-lg animate-pulse"></div>
          ))}
        </div>
      ) : filteredAndSortedCalls.length === 0 ? (
        <div className="text-center py-16">
          <History className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-xl font-semibold mb-2">No calls found</h3>
          <p className="text-muted-foreground">
            {filterStatus !== 'all' || searchTerm
              ? 'Try adjusting your filters'
              : 'Call history will appear here once you start calling employees'}
          </p>
        </div>
      ) : (
        <CallHistoryTable calls={filteredAndSortedCalls} employeeMap={employeeMap} />
      )}
    </div>
  );
}
