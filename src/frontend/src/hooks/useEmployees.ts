import { useQuery } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Principal } from '@dfinity/principal';
import type { Employee } from '../backend';

export function useEmployees() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<[Principal, Employee][]>({
    queryKey: ['employees'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getAllEmployeeStates();
    },
    enabled: !!actor && !actorFetching,
    refetchInterval: 5000, // Refresh every 5 seconds to update online status
  });

  return {
    employees: query.data,
    isLoading: query.isLoading,
    error: query.error,
  };
}
