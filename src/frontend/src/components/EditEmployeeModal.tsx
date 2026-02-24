import { useState, useEffect } from 'react';
import { useUpdateEmployee } from '../hooks/useQueries';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import type { Principal } from '@dfinity/principal';
import type { Employee } from '../backend';

interface EditEmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  principal: Principal;
  employee: Employee;
}

export default function EditEmployeeModal({ isOpen, onClose, principal, employee }: EditEmployeeModalProps) {
  const [name, setName] = useState(employee.name);
  const [email, setEmail] = useState(employee.email);
  const [department, setDepartment] = useState(employee.department);
  const { mutate: updateEmployee, isPending } = useUpdateEmployee();

  useEffect(() => {
    setName(employee.name);
    setEmail(employee.email);
    setDepartment(employee.department);
  }, [employee]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !department.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    updateEmployee(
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
          toast.success('Employee updated successfully!');
          onClose();
        },
        onError: (error) => {
          toast.error('Failed to update employee');
          console.error(error);
        },
      }
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Employee</DialogTitle>
          <DialogDescription>
            Update employee information
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="edit-name">Full Name</Label>
            <Input
              id="edit-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Doe"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-email">Email</Label>
            <Input
              id="edit-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="john@example.com"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-department">Department</Label>
            <Input
              id="edit-department"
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
              {isPending ? 'Updating...' : 'Update'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
