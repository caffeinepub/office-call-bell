import { useState, useMemo } from 'react';
import { useEmployees } from '../hooks/useEmployees';
import { useUserRole } from '../hooks/useUserRole';
import { useInitiateCall } from '../hooks/useInitiateCall';
import EmployeeCard from '../components/EmployeeCard';
import SearchAndFilterBar from '../components/SearchAndFilterBar';
import AddEmployeeModal from '../components/AddEmployeeModal';
import EditEmployeeModal from '../components/EditEmployeeModal';
import AccessDeniedScreen from '../components/AccessDeniedScreen';
import { Button } from '@/components/ui/button';
import { Plus, Users } from 'lucide-react';
import { toast } from 'sonner';
import type { Principal } from '@dfinity/principal';
import type { Employee } from '../backend';

export default function AdminDashboard() {
  const { data: role, isLoading: roleLoading } = useUserRole();
  const { employees, isLoading: employeesLoading } = useEmployees();
  const { initiateGroupCall, isInitiatingGroup } = useInitiateCall();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all');
  const [selectedEmployees, setSelectedEmployees] = useState<Set<string>>(new Set());
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<{ principal: Principal; employee: Employee } | null>(null);

  const departments = useMemo(() => {
    if (!employees) return [];
    const depts = new Set(employees.map(([_, emp]) => emp.department));
    return Array.from(depts).sort();
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    if (!employees) return [];
    
    return employees.filter(([_, emp]) => {
      const matchesSearch = searchTerm === '' || 
        emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.email.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesDepartment = selectedDepartment === 'all' || emp.department === selectedDepartment;
      
      return matchesSearch && matchesDepartment;
    });
  }, [employees, searchTerm, selectedDepartment]);

  const handleToggleSelect = (principalStr: string) => {
    setSelectedEmployees(prev => {
      const newSet = new Set(prev);
      if (newSet.has(principalStr)) {
        newSet.delete(principalStr);
      } else {
        newSet.add(principalStr);
      }
      return newSet;
    });
  };

  const handleCallSelected = async () => {
    if (selectedEmployees.size === 0) {
      toast.error('Please select at least one employee');
      return;
    }

    const principals = Array.from(selectedEmployees).map(str => {
      const [principal] = employees!.find(([p]) => p.toString() === str)!;
      return principal;
    });

    try {
      await initiateGroupCall(principals);
      toast.success(`Called ${selectedEmployees.size} employee${selectedEmployees.size > 1 ? 's' : ''}`);
      setSelectedEmployees(new Set());
    } catch (error) {
      toast.error('Failed to initiate group call');
    }
  };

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
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Employee Management</h1>
          <p className="text-muted-foreground">Call and manage your team members</p>
        </div>
        <Button
          onClick={() => setIsAddModalOpen(true)}
          className="bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Employee
        </Button>
      </div>

      <SearchAndFilterBar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        selectedDepartment={selectedDepartment}
        onDepartmentChange={setSelectedDepartment}
        departments={departments}
      />

      {selectedEmployees.size > 0 && (
        <div className="mb-6 p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-amber-600" />
            <span className="font-medium text-amber-900 dark:text-amber-100">
              {selectedEmployees.size} employee{selectedEmployees.size > 1 ? 's' : ''} selected
            </span>
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <Button
              variant="outline"
              onClick={() => setSelectedEmployees(new Set())}
              className="flex-1 sm:flex-none"
            >
              Clear
            </Button>
            <Button
              onClick={handleCallSelected}
              disabled={isInitiatingGroup}
              className="bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white flex-1 sm:flex-none"
            >
              {isInitiatingGroup ? 'Calling...' : 'Call Selected'}
            </Button>
          </div>
        </div>
      )}

      {employeesLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-48 bg-card border border-border rounded-xl animate-pulse"></div>
          ))}
        </div>
      ) : filteredEmployees.length === 0 ? (
        <div className="text-center py-16">
          <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-xl font-semibold mb-2">No employees found</h3>
          <p className="text-muted-foreground mb-6">
            {searchTerm || selectedDepartment !== 'all'
              ? 'Try adjusting your filters'
              : 'Add your first employee to get started'}
          </p>
          {!searchTerm && selectedDepartment === 'all' && (
            <Button onClick={() => setIsAddModalOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Employee
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredEmployees.map(([principal, employee]) => (
            <EmployeeCard
              key={principal.toString()}
              principal={principal}
              employee={employee}
              isSelected={selectedEmployees.has(principal.toString())}
              onToggleSelect={handleToggleSelect}
              onEdit={() => setEditingEmployee({ principal, employee })}
            />
          ))}
        </div>
      )}

      <AddEmployeeModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />

      {editingEmployee && (
        <EditEmployeeModal
          isOpen={true}
          onClose={() => setEditingEmployee(null)}
          principal={editingEmployee.principal}
          employee={editingEmployee.employee}
        />
      )}
    </div>
  );
}
