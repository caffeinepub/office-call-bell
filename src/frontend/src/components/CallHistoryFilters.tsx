import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Search, ArrowUpDown } from 'lucide-react';

interface CallHistoryFiltersProps {
  sortOrder: 'asc' | 'desc';
  onSortOrderChange: (order: 'asc' | 'desc') => void;
  filterStatus: 'all' | 'acknowledged' | 'missed' | 'active';
  onFilterStatusChange: (status: 'all' | 'acknowledged' | 'missed' | 'active') => void;
  searchTerm: string;
  onSearchTermChange: (term: string) => void;
}

export default function CallHistoryFilters({
  sortOrder,
  onSortOrderChange,
  filterStatus,
  onFilterStatusChange,
  searchTerm,
  onSearchTermChange,
}: CallHistoryFiltersProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-4 mb-6">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search by employee name or email..."
          value={searchTerm}
          onChange={(e) => onSearchTermChange(e.target.value)}
          className="pl-10"
        />
      </div>
      <Select value={filterStatus} onValueChange={onFilterStatusChange}>
        <SelectTrigger className="w-full sm:w-[180px]">
          <SelectValue placeholder="All Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Status</SelectItem>
          <SelectItem value="acknowledged">Acknowledged</SelectItem>
          <SelectItem value="missed">Missed</SelectItem>
          <SelectItem value="active">Active</SelectItem>
        </SelectContent>
      </Select>
      <Button
        variant="outline"
        onClick={() => onSortOrderChange(sortOrder === 'asc' ? 'desc' : 'asc')}
        className="w-full sm:w-auto"
      >
        <ArrowUpDown className="w-4 h-4 mr-2" />
        {sortOrder === 'asc' ? 'Oldest First' : 'Newest First'}
      </Button>
    </div>
  );
}
