import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Smartphone, X } from 'lucide-react';
import { systemAudio } from '../utils/audioEngine';
import { SystemFrame } from './SystemFrame';

interface ProximityPushupModalProps {
  currentPushups: number;
  targetPushups: number;
  onAddRep: () => void;
  onClose: () => void;
}

export const ProximityPushupModal: React.FC<ProximityPushupModalProps> = ({
  currentPushups,
  targetPushups,
  onAddRep,
  onClose,
}) => {
  const [sessionReps, setSessionReps] = useState(0);
  const [flash, setFlash] = useState(false);
  const [sensorStatus, setSensorStatus] = useState<'proximity' | 'touch_ready'>('touch_ready');
  const lastRepTimeRef = useRef(0);

  const registerRep = useCallback(() => {
    const now = Date.now();
    if (now - lastRepTimeRef.current < 550) return;
    lastRepTimeRef.current = now;

    systemAudio.playChime(1.25);
    systemAudio.vibrate(45);
    setSessionReps((c) => c + 1);
    onAddRep();
    setFlash(true);
    window.setTimeout(() => setFlash(false), 260);
  }, [onAddRep]);

  useEffect(() => {
    const handleUserProximity = (event: Event) => {
      const e = event as Event & { near?: boolean };
      setSensorStatus('proximity');
      if (e.near) {
        registerRep();
      }
    };

    const handleDeviceProximity = (event: Event) => {
      const e = event as Event & { value?: number; max?: number };
      setSensorStatus('proximity');
      if (typeof e.value === 'number' && e.value <= 3) {
        registerRep();
      }
    };

    window.addEventListener('userproximity', handleUserProximity);
    window.addEventListener('deviceproximity', handleDeviceProximity);

    // Optional AmbientLightSensor on Android Chromium (detects chest shadow darkening screen)
    let lightSensor: { start: () => void; stop: () => void; illuminance?: number; onreading?: () => void } | null = null;
    const win = window as unknown as {
      AmbientLightSensor?: new () => { start: () => void; stop: () => void; illuminance?: number; onreading?: () => void };
    };
    let wasDark = false;
    if (win.AmbientLightSensor) {
      try {
        lightSensor = new win.AmbientLightSensor();
        lightSensor.onreading = () => {
          setSensorStatus('proximity');
          const lux = lightSensor?.illuminance ?? 100;
          if (lux < 12 && !wasDark) {
            wasDark = true;
            registerRep();
          } else if (lux > 28) {
            wasDark = false;
          }
        };
        lightSensor.start();
      } catch {
        lightSensor = null;
      }
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        registerRep();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('userproximity', handleUserProximity);
      window.removeEventListener('deviceproximity', handleDeviceProximity);
      window.removeEventListener('keydown', handleKeyDown);
      if (lightSensor) {
        try {
          lightSensor.stop();
        } catch {
          // Ignore sensor cleanup error
        }
      }
    };
  }, [registerRep]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Proximity Push-Up Counter"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg">
        <SystemFrame
          header="[ PROXIMITY COUNTER ]"
          subtitle="Place phone on the floor under your chest — approach or tap sensor zone to count"
          headerRight={
            <button
              type="button"
              aria-label="Close Proximity Counter"
              onClick={onClose}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center border border-[var(--sys-border-inner)] text-[var(--sys-text-muted)] hover:border-[var(--sys-primary)] hover:text-[var(--sys-text)]"
            >
              <X className="h-5 w-5" />
            </button>
          }
        >
          <div className="space-y-5 text-center">
            <div className="flex items-center justify-between text-xs text-[var(--sys-text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <Smartphone className="h-4 w-4 text-[var(--sys-primary-bright)]" />
                {sensorStatus === 'proximity'
                  ? 'Hardware Proximity / Light Sensor Active'
                  : 'Floor Sensor Pad Active (Tap with chest/nose or press Space)'}
              </span>
              <span className="font-mono-num font-bold text-[var(--sys-primary-bright)]">
                Daily: {currentPushups} / {targetPushups}
              </span>
            </div>

            {/* Giant AMOLED Sensor Trigger Pad */}
            <button
              type="button"
              onClick={registerRep}
              className={`relative flex min-h-[220px] w-full flex-col items-center justify-center border-2 transition duration-150 ${
                flash
                  ? 'border-white bg-[var(--sys-primary)]/45 shadow-[0_0_55px_var(--sys-glow-strong)]'
                  : 'border-[var(--sys-primary)] bg-black/90 hover:bg-[var(--sys-primary-faint)]'
              }`}
            >
              <span className="font-display text-xs tracking-[0.26em] uppercase text-[var(--sys-text-muted)]">
                Session Reps
              </span>
              <span className="font-mono-num my-2 text-7xl font-bold text-[var(--sys-primary-bright)] system-text-glow">
                {sessionReps}
              </span>
              <span className="font-display text-xs tracking-[0.2em] uppercase text-[var(--sys-text)]">
                [ APPROACH SENSOR OR TAP FOR +1 REP ]
              </span>
            </button>

            <p className="text-xs text-[var(--sys-text-muted)]">
              Every rep triggers a cyan flash, crystalline System chime, and haptic pulse. 550ms anti-bounce filter prevents double counts.
            </p>

            <button
              type="button"
              onClick={onClose}
              className="font-display min-h-[48px] w-full border border-[var(--sys-primary)] bg-[var(--sys-primary-soft)] px-5 py-3 text-sm font-bold tracking-[0.2em] uppercase text-[var(--sys-primary-bright)] hover:bg-[var(--sys-primary)]/35"
            >
              Finish Push-Up Set
            </button>
          </div>
        </SystemFrame>
      </div>
    </div>
  );
};
