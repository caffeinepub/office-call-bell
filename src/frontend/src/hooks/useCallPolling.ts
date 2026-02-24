import { useEffect, useState } from 'react';
import { useActor } from './useActor';
import { useInternetIdentity } from './useInternetIdentity';
import type { Call } from '../backend';

export function useCallPolling() {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const [incomingCall, setIncomingCall] = useState<Call | null>(null);
  const [isPolling, setIsPolling] = useState(false);

  useEffect(() => {
    if (!actor || !identity) {
      setIsPolling(false);
      return;
    }

    setIsPolling(true);
    let intervalId: NodeJS.Timeout;

    const pollForCalls = async () => {
      try {
        const call = await actor.checkIncomingCalls();
        if (call && call.status === 'active') {
          setIncomingCall(call);
        } else {
          setIncomingCall(null);
        }
      } catch (error) {
        console.error('Error polling for calls:', error);
      }
    };

    // Poll immediately
    pollForCalls();

    // Then poll every 3 seconds
    intervalId = setInterval(pollForCalls, 3000);

    return () => {
      clearInterval(intervalId);
      setIsPolling(false);
    };
  }, [actor, identity]);

  return {
    incomingCall,
    isPolling,
  };
}
