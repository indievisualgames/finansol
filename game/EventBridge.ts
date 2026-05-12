/**
 * EventBridge.ts
 * Singleton event emitter that bridges Phaser game events to React UI.
 * Phaser scenes emit events; React components listen via useEffect.
 */

type EventCallback = (...args: any[]) => void;

class EventBridgeClass {
  private listeners: Map<string, EventCallback[]> = new Map();

  on(event: string, callback: EventCallback): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);
    // Return unsubscribe function
    return () => this.off(event, callback);
  }

  off(event: string, callback: EventCallback): void {
    const cbs = this.listeners.get(event);
    if (!cbs) return;
    this.listeners.set(
      event,
      cbs.filter((cb) => cb !== callback)
    );
  }

  emit(event: string, ...args: any[]): void {
    const cbs = this.listeners.get(event);
    if (!cbs) return;
    cbs.forEach((cb) => cb(...args));
  }

  removeAll(event: string): void {
    this.listeners.delete(event);
  }
}

// Singleton instance — shared between Phaser and React
export const GameEvents = new EventBridgeClass();

// ── Event name constants ─────────────────────────────────────────────────────
export const EVENTS = {
  MISSION_COMPLETE: 'MISSION_COMPLETE',
  SCORE_UPDATE: 'SCORE_UPDATE',
  TIMER_TICK: 'TIMER_TICK',
  FLAG_FOUND: 'FLAG_FOUND',
  MISSION_FAILED: 'MISSION_FAILED',
  GAME_READY: 'GAME_READY',
} as const;

export type MissionCompletePayload = {
  missionId: number;
  score: number;
  maxScore: number;
  timeTaken: number;
  perfect: boolean;
};
