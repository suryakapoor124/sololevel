import React, { useState } from 'react';
import { AlertTriangle, Bell, BellRing, Download, Plus, Trash2, X } from 'lucide-react';
import type { NotificationPreferences, SystemAlarm } from '../game/types';
import { systemAudio } from '../utils/audioEngine';
import {
  getDeviceNotificationPermission,
  requestDeviceNotificationPermission,
  type DevicePermissionState,
  type NotificationCategory,
} from '../utils/notificationEngine';
import { SystemFrame } from './SystemFrame';

interface SystemAlarmsModalProps {
  alarms: SystemAlarm[];
  notificationPrefs: NotificationPreferences;
  canInstallPWA: boolean;
  onInstallPWA: () => void;
  onUpdateAlarms: (alarms: SystemAlarm[]) => void;
  onUpdateNotificationPrefs: (patch: Partial<NotificationPreferences>) => void;
  onSendTestNotification: () => void;
  onTriggerAlertPreview: (alarm: SystemAlarm) => void;
  onTriggerPenaltyDemo: () => void;
  onClose: () => void;
}

const CATEGORY_TOGGLES: { key: NotificationCategory; label: string; desc: string }[] = [
  { key: 'dailyReminders', label: 'Scheduled Daily Alarms', desc: 'Midnight countdown, hydration, and custom local times' },
  { key: 'questProgress', label: 'Quest & Rep Milestones', desc: 'Push-ups, squats, walk, water, and Study Dungeon clears' },
  { key: 'levelUps', label: 'Level-Ups & Shop Rewards', desc: 'Level gains, Ability Points, Random Box, and purchases' },
  { key: 'calorieWarnings', label: 'Calorie Shield & Sleep Alerts', desc: 'Poison Damage over 1,900 MP and sleep buffs/debuffs' },
  { key: 'shadowBosses', label: 'Shadow Boss & ARISE', desc: 'Weight milestone boss defeats and Shadow extractions' },
  { key: 'penaltyAlerts', label: 'Penalty Zone Warnings', desc: 'Missed quest takeover and survival completion' },
];

export const SystemAlarmsModal: React.FC<SystemAlarmsModalProps> = ({
  alarms,
  notificationPrefs,
  canInstallPWA,
  onInstallPWA,
  onUpdateAlarms,
  onUpdateNotificationPrefs,
  onSendTestNotification,
  onTriggerAlertPreview,
  onTriggerPenaltyDemo,
  onClose,
}) => {
  const [label, setLabel] = useState('');
  const [message, setMessage] = useState('');
  const [timeHHMM, setTimeHHMM] = useState('20:00');
  const [error, setError] = useState('');
  const [permission, setPermission] = useState<DevicePermissionState>(() => getDeviceNotificationPermission());

  const handleRequestPermission = async () => {
    systemAudio.playChime(1.18);
    const next = await requestDeviceNotificationPermission();
    setPermission(next);
    if (next === 'granted') {
      onUpdateNotificationPrefs({ deviceEnabled: true });
      onSendTestNotification();
    }
  };

  const handleToggle = (id: string) => {
    systemAudio.playChime(1.05);
    onUpdateAlarms(alarms.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a)));
  };

  const handleDelete = (id: string) => {
    systemAudio.playChime(0.85);
    onUpdateAlarms(alarms.filter((a) => a.id !== id));
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !message.trim()) {
      setError('Enter both an alarm title and System notification message.');
      return;
    }
    const created: SystemAlarm = {
      id: `alarm-${Date.now()}`,
      label: label.trim(),
      message: message.trim(),
      timeHHMM,
      enabled: true,
      lastTriggeredDate: null,
    };
    systemAudio.playChime(1.2);
    onUpdateAlarms([...alarms, created]);
    setLabel('');
    setMessage('');
    setError('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="System Alerts and Offline Console Configuration"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4"
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto">
        <SystemFrame
          header="[ SYSTEM ALERTS ]"
          subtitle="Device notifications for every System event, offline alarms & Penalty Protocol"
          headerRight={
            <button
              type="button"
              aria-label="Close System Alerts"
              onClick={onClose}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center border border-[var(--sys-border-inner)] text-[var(--sys-text-muted)] hover:border-[var(--sys-primary)] hover:text-[var(--sys-text)]"
            >
              <X className="h-5 w-5" />
            </button>
          }
        >
          <div className="space-y-4">
            {/* Native Device / Android Status-Bar Notification Controls */}
            <div className="system-subpanel space-y-3 border-[var(--sys-primary)]/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <BellRing className="mt-0.5 h-4 w-4 shrink-0 text-[var(--sys-primary-bright)]" />
                  <div>
                    <div className="font-display text-xs font-bold tracking-[0.16em] uppercase text-[var(--sys-primary-bright)]">
                      Device & Phone Notifications
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--sys-text-muted)]">
                      {permission === 'granted'
                        ? 'Permission granted — sends both phone status-bar alerts and holographic in-app popups.'
                        : permission === 'denied'
                          ? 'Blocked in browser settings — in-app holographic notifications still work automatically.'
                          : permission === 'unsupported'
                            ? 'Using built-in holographic System popups on this browser.'
                            : 'Allow phone notifications to receive lock-screen & status-bar alerts offline.'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {permission !== 'granted' && permission !== 'unsupported' && (
                    <button
                      type="button"
                      onClick={handleRequestPermission}
                      className="font-display min-h-[44px] border border-[var(--sys-primary-bright)] bg-[var(--sys-primary-soft)] px-3.5 py-2 text-xs font-bold tracking-[0.14em] uppercase text-[var(--sys-primary-bright)] hover:bg-[var(--sys-primary)]/35"
                    >
                      Enable Phone Alerts
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onSendTestNotification}
                    className="font-display min-h-[44px] border border-[var(--sys-border)] bg-black/75 px-3.5 py-2 text-xs font-semibold tracking-[0.12em] uppercase text-[var(--sys-text)] hover:border-[var(--sys-primary-bright)]"
                  >
                    Test Notification
                  </button>
                </div>
              </div>

              {/* Per-event notification toggles */}
              <div className="grid gap-2 border-t border-[var(--sys-border-inner)] pt-3 sm:grid-cols-2">
                {CATEGORY_TOGGLES.map((cat) => {
                  const active = notificationPrefs[cat.key];
                  return (
                    <div
                      key={cat.key}
                      className="flex items-center justify-between gap-2 border border-[var(--sys-border-inner)] bg-black/70 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <div className="font-display text-[11px] font-bold tracking-wider uppercase text-[var(--sys-text)]">
                          {cat.label}
                        </div>
                        <div className="truncate text-[10px] text-[var(--sys-text-muted)]">{cat.desc}</div>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={active}
                        aria-label={`Toggle ${cat.label}`}
                        onClick={() => {
                          systemAudio.playChime(1.05);
                          onUpdateNotificationPrefs({ [cat.key]: !active });
                        }}
                        className={`font-display min-h-[36px] min-w-[52px] shrink-0 border px-2 text-[11px] font-bold uppercase ${
                          active
                            ? 'border-[var(--sys-primary-bright)] bg-[var(--sys-primary-soft)] text-[var(--sys-primary-bright)]'
                            : 'border-[var(--sys-border-inner)] bg-black/60 text-[var(--sys-text-muted)]'
                        }`}
                      >
                        {active ? 'ON' : 'OFF'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {canInstallPWA && (
              <div className="system-subpanel flex items-center justify-between gap-3 p-3.5">
                <div>
                  <div className="font-display text-xs font-bold tracking-[0.16em] uppercase text-[var(--sys-primary-bright)]">
                    Install Offline Smartphone Console
                  </div>
                  <p className="text-xs text-[var(--sys-text-muted)]">
                    Add to home screen for fullscreen AMOLED standalone mode without internet.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onInstallPWA}
                  className="font-display inline-flex min-h-[44px] items-center gap-1.5 border border-[var(--sys-primary)] bg-[var(--sys-primary-soft)] px-3.5 py-2 text-xs font-bold uppercase text-[var(--sys-primary-bright)]"
                >
                  <Download className="h-4 w-4" />
                  <span>Install</span>
                </button>
              </div>
            )}

            {/* Existing Scheduled Alarms */}
            <div className="space-y-2.5">
              <div className="font-display text-xs font-bold tracking-[0.18em] uppercase text-[var(--sys-text-muted)]">
                Scheduled Offline Alarms
              </div>
              {alarms.map((alarm) => (
                <div
                  key={alarm.id}
                  className="system-subpanel flex flex-col justify-between gap-3 p-3.5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-num text-sm font-bold text-[var(--sys-primary-bright)]">
                        {alarm.timeHHMM}
                      </span>
                      <span className="font-display text-xs font-bold tracking-wider uppercase text-[var(--sys-text)]">
                        {alarm.label}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--sys-text-muted)]">{alarm.message}</p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onTriggerAlertPreview(alarm)}
                      className="min-h-[40px] border border-[var(--sys-border-inner)] bg-black/70 px-3 py-1.5 text-xs text-[var(--sys-primary-bright)] hover:border-[var(--sys-primary)]"
                    >
                      Test Alert
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggle(alarm.id)}
                      className={`min-h-[40px] border px-3 py-1.5 text-xs font-semibold ${
                        alarm.enabled
                          ? 'border-[var(--sys-primary)] bg-[var(--sys-primary-soft)] text-[var(--sys-primary-bright)]'
                          : 'border-[var(--sys-border-inner)] bg-black/60 text-[var(--sys-text-muted)]'
                      }`}
                    >
                      {alarm.enabled ? 'ON' : 'OFF'}
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete alarm ${alarm.label}`}
                      onClick={() => handleDelete(alarm.id)}
                      className="flex min-h-[40px] min-w-[40px] items-center justify-center border border-[var(--sys-border-inner)] bg-black/60 text-[var(--sys-text-muted)] hover:border-[#ff334b] hover:text-[#ff8a98]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Add Local Alarm */}
            <form onSubmit={handleAdd} className="system-subpanel space-y-2.5 p-3.5">
              <div className="font-display flex items-center gap-2 text-xs font-bold tracking-[0.16em] uppercase text-[var(--sys-primary-bright)]">
                <Bell className="h-3.5 w-3.5" />
                <span>Add Local Offline Alert</span>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-[120px_1fr]">
                <input
                  type="time"
                  aria-label="Alarm time"
                  value={timeHHMM}
                  onChange={(e) => setTimeHHMM(e.target.value)}
                  className="font-mono-num min-h-[44px] border border-[var(--sys-border-inner)] bg-black/85 px-3 py-2 text-sm text-[var(--sys-text)]"
                />
                <input
                  type="text"
                  aria-label="Alarm title"
                  value={label}
                  onChange={(e) => {
                    setLabel(e.target.value);
                    setError('');
                  }}
                  placeholder="Alert title (e.g. Exam Break Walk)"
                  className="min-h-[44px] border border-[var(--sys-border-inner)] bg-black/85 px-3 py-2 text-sm text-[var(--sys-text)]"
                />
              </div>
              <input
                type="text"
                aria-label="Alert message"
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  setError('');
                }}
                placeholder="Full-screen System popup message"
                className="min-h-[44px] w-full border border-[var(--sys-border-inner)] bg-black/85 px-3 py-2 text-sm text-[var(--sys-text)]"
              />
              {error && <p className="text-xs text-[#ff8a98]">{error}</p>}
              <button
                type="submit"
                className="font-display inline-flex min-h-[44px] items-center gap-1.5 border border-[var(--sys-primary)] bg-[var(--sys-primary-soft)] px-4 py-2 text-xs font-bold tracking-[0.14em] uppercase text-[var(--sys-primary-bright)]"
              >
                <Plus className="h-4 w-4" />
                <span>Schedule Alert</span>
              </button>
            </form>

            {/* Penalty Zone Trigger for Testing / Discipline Enforcement */}
            <div className="border border-[#ff334b]/45 bg-[#ff334b]/10 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#ff5a6e]" />
                  <div>
                    <div className="font-display text-xs font-bold tracking-[0.14em] uppercase text-[#ff8a98]">
                      Penalty Zone Protocol
                    </div>
                    <p className="text-xs text-[#e598a2]">
                      Triggers automatically at midnight if Daily Quest is missed without a Streak Shield, or enter manually now.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onTriggerPenaltyDemo();
                  }}
                  className="font-display min-h-[44px] whitespace-nowrap border border-[#ff334b] bg-[#ff334b]/20 px-3.5 py-2 text-xs font-bold tracking-wider uppercase text-[#ffd4da] hover:bg-[#ff334b]/35"
                >
                  Enter Penalty Zone
                </button>
              </div>
            </div>
          </div>
        </SystemFrame>
      </div>
    </div>
  );
};
