# Ownership and boundaries

The pnpm workspace publishes six independent packages. The Vite Playground consumes their sources. The consumer fixture installs packed artifacts to check public exports and generated declarations. Each package owns its entry point, tests and build output.

| Owner | Responsibility |
| --- | --- |
| Application | Committed input values, remote data fetching, registered tab renderers |
| Cron and datetime hooks | Editable drafts and commit or discard transitions |
| Filter input | Query, activation, request lifetime and option display |
| Control bar provider | Per-layout tab state and persisted height |
| Side panel provider | Current panel session, dismissal permissions and guard references |
| Unit | Pure number formatting and unit lookup without React |

Keep framework-independent transformations separate from event handling. Share a pattern across packages through [documentation](../patterns/lifecycle.md) until a dependency has a clear public contract. UI adapters translate consumer component props at the boundary. Keep built-in fallback behavior and button semantics covered when changing a slot.
