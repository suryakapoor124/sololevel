import React, { useEffect, useRef, useState } from 'react';
import { Compass, Footprints, Play, Square, X } from 'lucide-react';
import { formatCountdownHHMMSS } from '../game/systemEngine';
import { systemAudio } from '../utils/audioEngine';
import { SystemFrame } from './SystemFrame';

interface WalkTrackerModalProps {
  onCommitWalk: (minutes: number, steps: number) => void;
  onClose: () => void;
}

function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export const WalkTrackerModal: React.FC<WalkTrackerModalProps> = ({ onCommitWalk, onClose }) => {
  const [tracking, setTracking] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [steps, setSteps] = useState(0);
  const [distanceMeters, setDistanceMeters] = useState(0);
  const [gpsStatus, setGpsStatus] = useState('Standby (100% Offline GPS & Motion)');

  const lastCoordsRef = useRef<{ lat: number; lon: number } | null>(null);
  const lastStepTimeRef = useRef(0);

  // Live session timer
  useEffect(() => {
    if (!tracking) return;
    const id = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [tracking]);

  // Offline Accelerometer Pedometer + Offline Satellite Geolocation
  useEffect(() => {
    if (!tracking) return;

    const handleMotion = (e: DeviceMotionEvent) => {
      const acc = e.accelerationIncludingGravity;
      if (!acc || acc.x === null || acc.y === null || acc.z === null) return;
      const magnitude = Math.sqrt(acc.x * acc.x + acc.y * acc.y + acc.z * acc.z);
      const now = Date.now();
      if (magnitude > 12.2 && now - lastStepTimeRef.current > 360) {
        lastStepTimeRef.current = now;
        setSteps((prev) => prev + 1);
        setDistanceMeters((prev) => prev + 0.74);
      }
    };

    window.addEventListener('devicemotion', handleMotion);

    let watchId: number | null = null;
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      setGpsStatus('Acquiring Offline Satellite GPS + Accelerometer...');
      watchId = navigator.geolocation.watchPosition(
        (pos) => {
          setGpsStatus('Offline GPS + Motion Active');
          const { latitude, longitude } = pos.coords;
          if (lastCoordsRef.current) {
            const delta = haversineMeters(
              lastCoordsRef.current.lat,
              lastCoordsRef.current.lon,
              latitude,
              longitude
            );
            if (delta >= 3 && delta < 120) {
              setDistanceMeters((d) => d + delta);
              setSteps((s) => s + Math.round(delta / 0.75));
            }
          }
          lastCoordsRef.current = { lat: latitude, lon: longitude };
        },
        () => {
          setGpsStatus('Accelerometer Motion Mode (No GPS Signal Needed)');
        },
        { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
      );
    } else {
      setGpsStatus('Accelerometer Motion Mode');
    }

    return () => {
      window.removeEventListener('devicemotion', handleMotion);
      if (watchId !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [tracking]);

  const earnedMinutes = Math.max(elapsedSec >= 60 ? Math.floor(elapsedSec / 60) : 0, Math.floor(steps / 100));

  const handleFinish = () => {
    const mins = Math.max(earnedMinutes, elapsedSec > 0 || steps > 0 ? 1 : 0);
    if (mins > 0 || steps > 0) {
      systemAudio.playLevelUp();
      onCommitWalk(mins, steps);
    }
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Offline Movement and Walk Tracker"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg">
        <SystemFrame
          header="[ MOVEMENT TRACKER ]"
          subtitle="Offline motion sensor & satellite GPS — awards AGI & Daily Walk progress"
          headerRight={
            <button
              type="button"
              aria-label="Close Walk Tracker"
              onClick={onClose}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center border border-[var(--sys-border-inner)] text-[var(--sys-text-muted)] hover:border-[var(--sys-primary)] hover:text-[var(--sys-text)]"
            >
              <X className="h-5 w-5" />
            </button>
          }
        >
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs text-[var(--sys-text-muted)]">
              <Compass className="h-4 w-4 text-[var(--sys-primary-bright)]" />
              <span>{gpsStatus}</span>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="system-subpanel p-3.5">
                <div className="font-display text-[10px] tracking-[0.18em] uppercase text-[var(--sys-text-muted)]">
                  Elapsed
                </div>
                <div className="font-mono-num mt-1 text-lg font-bold text-[var(--sys-primary-bright)]">
                  {formatCountdownHHMMSS(elapsedSec)}
                </div>
              </div>
              <div className="system-subpanel p-3.5">
                <div className="font-display text-[10px] tracking-[0.18em] uppercase text-[var(--sys-text-muted)]">
                  Steps
                </div>
                <div className="font-mono-num mt-1 text-lg font-bold text-[var(--sys-text)]">
                  {steps.toLocaleString()}
                </div>
              </div>
              <div className="system-subpanel p-3.5">
                <div className="font-display text-[10px] tracking-[0.18em] uppercase text-[var(--sys-text-muted)]">
                  Distance
                </div>
                <div className="font-mono-num mt-1 text-lg font-bold text-[var(--sys-text)]">
                  {(distanceMeters / 1000).toFixed(2)} km
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => {
                  systemAudio.playChime(tracking ? 0.9 : 1.2);
                  setTracking((t) => !t);
                }}
                className="font-display inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 border border-[var(--sys-primary-bright)] bg-[var(--sys-primary-soft)] px-4 py-2.5 text-xs font-bold tracking-[0.18em] uppercase text-[var(--sys-primary-bright)] hover:bg-[var(--sys-primary)]/35"
              >
                {tracking ? <Square className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                <span>{tracking ? 'Pause Walk Session' : 'Start Offline Walk'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  systemAudio.playChime(1.1);
                  setSteps((s) => s + 250);
                  setDistanceMeters((d) => d + 185);
                  setElapsedSec((e) => e + 150);
                }}
                className="font-mono-num inline-flex min-h-[48px] items-center gap-1.5 border border-[var(--sys-border-inner)] bg-black/70 px-3.5 py-2 text-xs text-[var(--sys-text)] hover:border-[var(--sys-primary)]"
              >
                <Footprints className="h-4 w-4 text-[var(--sys-primary-bright)]" />
                <span>+250 Steps</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleFinish}
              className="font-display min-h-[48px] w-full border border-[var(--sys-border)] bg-black/80 px-5 py-3 text-xs font-bold tracking-[0.18em] uppercase text-[var(--sys-text)] transition hover:border-[var(--sys-primary-bright)] hover:bg-[var(--sys-primary-faint)]"
            >
              Sync Walk ({Math.max(earnedMinutes, steps > 0 ? 1 : 0)} min · {steps} steps) to Daily Quest
            </button>
          </div>
        </SystemFrame>
      </div>
    </div>
  );
};
