declare const Peer: any;

namespace BadDates {
  const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const MAX_CODE_ATTEMPTS = 3;

  function makeRoomCode(): string {
    let code = '';
    for (let index = 0; index < 4; index += 1) {
      code += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
    }
    return code;
  }

  function describeNetError(err: any): string {
    const type = err && err.type ? String(err.type) : '';
    switch (type) {
      case 'browser-incompatible':
        return 'This browser does not support the tech needed for rooms.';
      case 'network':
        return 'Network trouble — check the connection and try again.';
      case 'webrtc':
        return 'The connection was blocked. Both devices may need to be on the same Wi-Fi.';
      case 'server-error':
      case 'socket-error':
      case 'socket-closed':
        return 'Could not reach the room service. Try again in a moment.';
      default:
        return 'Connection trouble — please try again.';
    }
  }

  /** Runs on the TV: owns the room, relays nothing (peers talk directly to it). */
  export class HostNet {
    code = '';
    onReady: ((code: string) => void) | null = null;
    onError: ((message: string) => void) | null = null;
    onMessage: ((connId: string, msg: any) => void) | null = null;
    onLeave: ((connId: string) => void) | null = null;

    private peer: any = null;
    private conns = new Map<string, any>();
    private attempts = 0;
    private preferred: string | null = null;

    /** `preferredCode` reuses a room code after a page refresh. */
    start(preferredCode?: string): void {
      this.attempts += 1;

      if (preferredCode) {
        this.preferred = preferredCode;
      }

      const code = this.preferred && this.attempts <= 2 ? this.preferred : makeRoomCode();
      const peer = new Peer(`baddates-${code}`, { debug: 0 });
      this.peer = peer;

      peer.on('open', () => {
        this.code = code;
        this.onReady?.(code);
      });

      peer.on('connection', (conn: any) => {
        this.conns.set(conn.peer, conn);
        conn.on('data', (data: unknown) => this.onMessage?.(conn.peer, data));
        const drop = () => {
          if (this.conns.get(conn.peer) === conn) {
            this.conns.delete(conn.peer);
          }
          this.onLeave?.(conn.peer);
        };
        conn.on('close', drop);
        conn.on('error', drop);
      });

      // Keep the signaling link alive; data channels are unaffected.
      peer.on('disconnected', () => {
        try {
          peer.reconnect();
        } catch {
          // Peer already destroyed.
        }
      });

      peer.on('error', (err: any) => {
        if (err && err.type === 'unavailable-id') {
          // Another room took the code — roll a new one and try again.
          this.destroy();
          if (this.attempts < MAX_CODE_ATTEMPTS) {
            this.start();
          } else {
            this.onError?.('Could not open a room. Please try again in a moment.');
          }
          return;
        }
        this.onError?.(describeNetError(err));
      });
    }

    send(connId: string, msg: unknown): void {
      const conn = this.conns.get(connId);
      if (conn && conn.open) {
        try {
          conn.send(msg);
        } catch {
          // A dropped message is recovered by the next broadcast.
        }
      }
    }

    destroy(): void {
      for (const conn of this.conns.values()) {
        try {
          conn.close();
        } catch {
          // Already closed.
        }
      }
      this.conns.clear();
      if (this.peer) {
        try {
          this.peer.destroy();
        } catch {
          // Already destroyed.
        }
        this.peer = null;
      }
    }
  }

  /** Runs on a phone: talks to the room's host peer. */
  export class ClientNet {
    onOpen: (() => void) | null = null;
    onMessage: ((msg: any) => void) | null = null;
    onDown: ((message: string) => void) | null = null;

    private peer: any = null;
    private conn: any = null;
    private opened = false;
    private stopping = false;

    connect(code: string): void {
      const peer = new Peer({ debug: 0 });
      this.peer = peer;

      peer.on('open', () => {
        if (this.stopping) return;
        const conn = peer.connect(`baddates-${code}`, { reliable: true });
        this.conn = conn;

        const timeout = window.setTimeout(() => {
          if (!this.opened) {
            this.down('Could not reach the room. Check the code and try again.');
          }
        }, 12000);

        conn.on('open', () => {
          window.clearTimeout(timeout);
          if (this.stopping || this.opened) return;
          this.opened = true;
          this.onOpen?.();
        });
        conn.on('data', (data: unknown) => this.onMessage?.(data));
        conn.on('close', () => {
          window.clearTimeout(timeout);
          if (this.opened && !this.stopping) {
            this.down('Connection lost. Rejoin to keep playing.');
          }
        });
        conn.on('error', () => {
          // Surface errors via close/timeout paths instead.
        });
      });

      peer.on('error', (err: any) => {
        if (this.stopping || this.opened) return;
        if (err && err.type === 'peer-unavailable') {
          this.down('No open room with that code.');
          return;
        }
        this.down(describeNetError(err));
      });
    }

    send(msg: unknown): void {
      if (this.conn && this.conn.open) {
        try {
          this.conn.send(msg);
        } catch {
          // The host misses at most one action; the player can tap again.
        }
      }
    }

    close(): void {
      this.stopping = true;
      if (this.conn) {
        try {
          this.conn.close();
        } catch {
          // Already closed.
        }
        this.conn = null;
      }
      if (this.peer) {
        try {
          this.peer.destroy();
        } catch {
          // Already destroyed.
        }
        this.peer = null;
      }
    }

    private down(message: string): void {
      if (this.stopping) return;
      this.onDown?.(message);
    }
  }
}
