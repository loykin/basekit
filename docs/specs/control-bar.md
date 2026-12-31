# Control bar

[Usage](../../packages/control-bar/README.md) · [Public API](../../packages/control-bar/src/index.ts) · [Tests](../../packages/control-bar/src/__tests__/)

Opening a tab selects it and expands the bar. Closing an inactive tab preserves selection. Closing the active tab selects the last remaining tab or clears selection. Collapsing exits fullscreen. Fullscreen expands the bar.

The provider stores tabs, selection, height and collapsed state under its persist key. Fullscreen is session-only. Register renderers separately from persisted tab data.

An empty bar is absent unless `alwaysVisible` is set. While mounted, the root publishes its measured height through `--control-bar-height` for ControlBarBody. Removing the root clears that reservation.
