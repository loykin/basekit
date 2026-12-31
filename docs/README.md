# Basekit documentation

Use the [package READMEs](../README.md#packages) for installation and examples. Use the specs below for behavior that callers can rely on. Public types live in each package's source.

| Package contract | Start here for |
| --- | --- |
| [Control bar](specs/control-bar.md) | Tab lifecycle, persistence and reserved space |
| [Cron input](specs/cron-input.md) | Expression grammar and draft editing |
| [Datetime range](specs/datetime-range.md) | Range validity, precision and presets |
| [Filter input](specs/filter-input.md) | Value shapes and remote options |
| [Side panel](specs/side-panel.md) | Close permissions, guards and sizing |
| [Unit](specs/unit.md) | Scaling, labels and precision |

## Working on Basekit

- Find the [owner](architecture/overview.md) and review the [development principles](playbooks/development.md).
- Check [lifecycle patterns](patterns/lifecycle.md) and [known failures](failures/README.md) before editing.
- Follow the [testing](playbooks/testing.md) and [release](playbooks/release.md) procedures.
- Keep proposals such as [floating layers](design/floating.md) separate from shipped contracts. Record lasting choices in [decisions](decisions/README.md).
- Keep scratch reports under ignored `.working/`. Move verified lessons into a test, spec or failure entry. Link to the owner instead of restating a rule.
