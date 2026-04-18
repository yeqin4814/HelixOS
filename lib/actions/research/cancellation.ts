/**
 * Search Cancellation Manager for Research Discovery
 * Tracks in-flight searches and provides cancellation support
 */

export class SearchCancellationManager {
  private controllers = new Map<string, AbortController>();

  /** Creates and stores an AbortController for the given searchId */
  startSearch(searchId: string): AbortController {
    const controller = new AbortController();
    this.controllers.set(searchId, controller);
    return controller;
  }

  /** Aborts the controller for searchId. Returns true if found. */
  cancelSearch(searchId: string): boolean {
    const controller = this.controllers.get(searchId);
    if (!controller) return false;
    controller.abort();
    this.controllers.delete(searchId);
    return true;
  }

  /** Cancels all in-flight searches. Returns the count cancelled. */
  cancelAll(): number {
    const count = this.controllers.size;
    for (const controller of this.controllers.values()) {
      controller.abort();
    }
    this.controllers.clear();
    return count;
  }

  /** Returns true if searchId is actively tracked (not cancelled/cleaned up) */
  isActive(searchId: string): boolean {
    return this.controllers.has(searchId);
  }

  /** Returns the number of active searches */
  getActiveCount(): number {
    return this.controllers.size;
  }

  /** Removes a search from tracking without aborting */
  cleanup(searchId: string): void {
    this.controllers.delete(searchId);
  }
}

/** Singleton instance */
export const searchCancellation = new SearchCancellationManager();
