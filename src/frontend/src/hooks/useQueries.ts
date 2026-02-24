import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Principal } from '@dfinity/principal';
import type { UserProfile, EmployeeInput, Call } from '../backend';

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

export function useAddEmployee() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ employeePrincipal, employeeInput }: { employeePrincipal: Principal; employeeInput: EmployeeInput }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addEmployee(employeePrincipal, employeeInput);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
    },
  });
}

export function useUpdateEmployee() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ employeePrincipal, employeeInput }: { employeePrincipal: Principal; employeeInput: EmployeeInput }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateEmployee(employeePrincipal, employeeInput);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
    },
  });
}

export function useAdminCallHistory() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Call[]>({
    queryKey: ['adminCallHistory'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getAdminCallHistory();
    },
    enabled: !!actor && !actorFetching,
    refetchInterval: 5000,
  });
}

export function useEmployeeCallHistory() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Call[]>({
    queryKey: ['employeeCallHistory'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getEmployeeCallHistory();
    },
    enabled: !!actor && !actorFetching,
    refetchInterval: 5000,
  });
}

export function useAcknowledgeCall() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (callId: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.acknowledgeCall(callId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employeeCallHistory'] });
      queryClient.invalidateQueries({ queryKey: ['adminCallHistory'] });
    },
  });
}
