import { useState } from 'react';
import { useAddEmployee } from '../hooks/useQueries';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Principal } from '@dfinity/principal';

interface AddEmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AddEmployeeModal({ isOpen, onClose }: AddEmployeeModalProps) {
  const [principalId, setPrincipalId] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('');
  const { mutate: addEmployee, isPending } = useAddEmployee();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!principalId.trim() || !name.trim() || !email.trim() || !department.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    let principal: Principal;
    try {
      principal = Principal.fromText(principalId.trim());
    } catch (error) {
      toast.error('Invalid Principal ID format');
      return;
    }

    addEmployee(
      {
        employeePrincipal: principal,
        employeeInput: {
          name: name.trim(),
          email: email.trim(),
          department: department.trim(),
        },
      },
      {
        onSuccess: () => {
          toast.success('Employee added successfully!');
          setPrincipalId('');
          setName('');
          setEmail('');
          setDepartment('');
          onClose();
        },
        onError: (error) => {
          toast.error('Failed to add employee');
          console.error(error);
        },
      }
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Employee</DialogTitle>
          <DialogDescription>
            Enter the employee's Principal ID and details
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="principalId">Principal ID</Label>
            <Input
              id="principalId"
              value={principalId}
              onChange={(e) => setPrincipalId(e.target.value)}
              placeholder="xxxxx-xxxxx-xxxxx-xxxxx-xxx"
              required
            />
            <p className="text-xs text-muted-foreground">
              The employee's Internet Identity Principal ID
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Doe"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="john@example.com"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="department">Department</Label>
            <Input
              id="department"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="Engineering"
              required
            />
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="flex-1 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white"
            >
              {isPending ? 'Adding...' : 'Add Employee'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
