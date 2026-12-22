import type { DesignTokenRepository } from '../../domain/tokens/ports';
import type { TokenWorkspace } from '../../domain/tokens/types';
import { tokenWorkspaceSchema } from '../validation/tokenSchemas';

const STORAGE_KEY = 'rakitui:workspace:v1';

export class LocalStorageTokenRepository implements DesignTokenRepository {
  load(): TokenWorkspace | null {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw === null) {
        return null;
      }
      const parsed = tokenWorkspaceSchema.safeParse(JSON.parse(raw));
      return parsed.success ? parsed.data : null;
    } catch {
      return null;
    }
  }

  save(workspace: TokenWorkspace): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace));
    } catch {
      // Ignore storage quota errors cleanly.
    }
  }

  clear(): void {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage restrictions.
    }
  }
}

export class InMemoryTokenRepository implements DesignTokenRepository {
  private current: TokenWorkspace | null;

  constructor(initial: TokenWorkspace | null = null) {
    this.current = initial;
  }

  load(): TokenWorkspace | null {
    return this.current;
  }

  save(workspace: TokenWorkspace): void {
    this.current = workspace;
  }

  clear(): void {
    this.current = null;
  }
}
