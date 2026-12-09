import { router, type Href } from "expo-router";

/**
 * Dismisses any stacked routes and replaces the root route so Back cannot return to prior flows.
 */
export function resetToRoute(href: Href): void {
  if (router.canDismiss()) {
    router.dismissAll();
  }
  router.replace(href);
}
