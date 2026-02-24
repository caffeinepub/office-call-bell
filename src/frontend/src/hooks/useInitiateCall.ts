import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Principal } from '@dfinity/principal';

export function useInitiateCall() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  const individualMutation = useMutation({
    mutationFn: async (recipient: Principal) => {
      if (!actor) throw new Error('Actor not available');
      return actor.initiateIndividualCall(recipient);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminCallHistory'] });
    },
  });

  const groupMutation = useMutation({
    mutationFn: async (recipients: Principal[]) => {
      if (!actor) throw new Error('Actor not available');
      return actor.initiateGroupCall(recipients);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminCallHistory'] });
    },
  });

  return {
    initiateIndividualCall: individualMutation.mutateAsync,
    isInitiatingIndividual: individualMutation.isPending,
    initiateGroupCall: groupMutation.mutateAsync,
    isInitiatingGroup: groupMutation.isPending,
  };
}
