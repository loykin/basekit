# Side panel

[Usage](../../packages/side-panel/README.md) · [Public API](../../packages/side-panel/src/index.ts) · [Tests](../../packages/side-panel/src/__tests__/)

Each provider owns one current panel. Opening replaces its content and merges call options over provider defaults. Left and right use width. Top and bottom use height. Closing hides the panel while retaining content.

Outside clicks and Escape dismiss by default. Respect their disable flags, nested overlays and registered outside-click guards. Unregister guards on unmount.

A synchronous or asynchronous onBeforeClose may veto closing. Approval applies only to the opening that requested it, even if a replacement reuses the same options and content.
