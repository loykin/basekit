# State lifetime

## Controlled drafts

The parent owns the committed value. Copy it when opening, preserve edits across unrelated renders, and restore the latest committed value on cancel. Test with fresh prop objects while the editor stays open. See [cron](../specs/cron-input.md) and [datetime](../specs/datetime-range.md).

## Asynchronous work

Identify the operation that owns a result. Invalidate that operation when its input or owner changes, including transitions that start no new request. Recheck ownership after awaiting a result and before changing data, errors or loading state. A transport can ignore cancellation. See [remote filters](../specs/filter-input.md) and [panel replacement](../specs/side-panel.md).

## DOM resources

Attach observers when the target becomes available. Disconnect and clear derived state when it disappears. Exercise an initially absent target, removal and remount in one test. See [control bar](../specs/control-bar.md).
