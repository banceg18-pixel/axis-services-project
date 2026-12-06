// A link click that is handled on the spot (opens a menu, switches the
// language) and does not change page: the navigation bar must not start.
// The handler flags the click; NavigationProgress, which listens on the
// document after React's own handlers have run, then ignores it.

const handledClicks = new WeakSet<Event>();

export function keepPage(event: Event): void {
  handledClicks.add(event);
}

export function pageKept(event: Event): boolean {
  return handledClicks.has(event);
}
