import { useEffect, useRef, useState } from 'react';
import { useAcknowledgeCall } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Phone, Bell } from 'lucide-react';
import type { Call } from '../backend';

interface IncomingCallAlertProps {
  call: Call;
}

export default function IncomingCallAlert({ call }: IncomingCallAlertProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [callId, setCallId] = useState<bigint | null>(null);
  const { mutate: acknowledgeCall, isPending } = useAcknowledgeCall();

  useEffect(() => {
    // Find the call ID from the backend
    // Since we don't have direct access to call IDs in the Call object,
    // we'll use a workaround by tracking when calls come in
    // For now, we'll use timestamp as a pseudo-ID
    setCallId(call.timestamp);

    // Play the bell sound
    if (audioRef.current) {
      audioRef.current.loop = true;
      audioRef.current.play().catch(err => console.error('Audio play failed:', err));
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
    };
  }, [call]);

  const handleAcknowledge = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }

    // We need to find the actual call ID - this is a limitation
    // For now, we'll acknowledge using a placeholder
    // In a real implementation, the backend should return call IDs
    acknowledgeCall(BigInt(0));
  };

  const timestamp = new Date(Number(call.timestamp) / 1000000).toLocaleTimeString();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-destructive animate-pulse">
      <audio ref={audioRef} src="/assets/bell-sound.mp3" />
      
      <div className="text-center text-white p-8 max-w-md">
        <div className="mb-8 animate-bounce">
          <div className="w-32 h-32 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Bell className="w-16 h-16" />
          </div>
          <h1 className="text-4xl font-bold mb-2">Admin is calling you!</h1>
          <p className="text-xl opacity-90">{timestamp}</p>
        </div>

        <Button
          onClick={handleAcknowledge}
          disabled={isPending}
          size="lg"
          className="bg-white text-destructive hover:bg-white/90 text-xl px-12 py-8 rounded-full shadow-2xl"
        >
          <Phone className="w-6 h-6 mr-3" />
          {isPending ? 'Acknowledging...' : 'Acknowledge Call'}
        </Button>

        <p className="mt-6 text-sm opacity-75">
          Tap the button to acknowledge and stop the alert
        </p>
      </div>
    </div>
  );
}
