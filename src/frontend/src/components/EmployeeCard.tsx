import { useInitiateCall } from '../hooks/useInitiateCall';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Phone, Edit, Mail, Briefcase } from 'lucide-react';
import { toast } from 'sonner';
import type { Principal } from '@dfinity/principal';
import type { Employee } from '../backend';

interface EmployeeCardProps {
  principal: Principal;
  employee: Employee;
  isSelected: boolean;
  onToggleSelect: (principalStr: string) => void;
  onEdit: () => void;
}

export default function EmployeeCard({ principal, employee, isSelected, onToggleSelect, onEdit }: EmployeeCardProps) {
  const { initiateIndividualCall, isInitiatingIndividual } = useInitiateCall();

  const handleCall = async () => {
    try {
      await initiateIndividualCall(principal);
      toast.success(`Calling ${employee.name}`);
    } catch (error) {
      toast.error('Failed to initiate call');
    }
  };

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <Checkbox
              checked={isSelected}
              onCheckedChange={() => onToggleSelect(principal.toString())}
              className="mt-1"
            />
            <div>
              <h3 className="font-semibold text-lg">{employee.name}</h3>
              <Badge variant={employee.isOnline ? 'default' : 'secondary'} className="mt-1">
                <div className={`w-2 h-2 rounded-full mr-1 ${employee.isOnline ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                {employee.isOnline ? 'Online' : 'Offline'}
              </Badge>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onEdit}
            className="h-8 w-8"
          >
            <Edit className="w-4 h-4" />
          </Button>
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Mail className="w-4 h-4" />
            <span className="truncate">{employee.email}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Briefcase className="w-4 h-4" />
            <span>{employee.department}</span>
          </div>
        </div>

        <Button
          onClick={handleCall}
          disabled={isInitiatingIndividual}
          className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white"
        >
          <Phone className="w-4 h-4 mr-2" />
          {isInitiatingIndividual ? 'Calling...' : 'Call'}
        </Button>
      </CardContent>
    </Card>
  );
}
