import { isNavigationFailure, NavigationFailureType, Router } from "vue-router";

/** Navigation in progress for a router, if any */
const pending = new WeakMap<Router, { done: Promise<void>, end: () => void }>();

/**
 * Keeps track of the navigation in progress, as vue-router does not expose it.
 * Must be called before the other guards of the router are registered
 * @param router The router to track
 */
export function trackNavigation(router: Router): void {
    const end = (): void => {
        pending.get(router)?.end();
        pending.delete(router);
    };

    router.beforeEach(() => {
        if (!pending.has(router)) {
            let resolve: () => void = () => {};
            const done = new Promise<void>((r) => resolve = r);
            pending.set(router, { done, end: resolve });
        }
    });
    router.afterEach((_to, _from, failure) => {
        // A cancelled navigation was replaced by a newer one, still in progress
        if (!isNavigationFailure(failure, NavigationFailureType.cancelled)) {
            end();
        }
    });
    router.onError(end);
}

/**
 * Resolves once no navigation is in progress. A navigation started while one is
 * pending cancels it: wait for this before a navigation the user did not ask for.
 * Never await it from a navigation guard
 * @param router A router set up with `trackNavigation`
 */
export async function waitForNavigation(router: Router): Promise<void> {
    await pending.get(router)?.done;
}
