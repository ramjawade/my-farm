# CDS plugin

The Canvas Design System for My Farm, as one Claude Code plugin. The CDS document on claude.ai is
the spec; these skills follow it.

| Skill | Command | CDS step |
|---|---|---|
| setup | `/cds:setup` | 0: product notes, browser check, token check |
| design | `/cds:design` | Runs the whole flow, 0 to 8, and takes changes to approved features |
| prototype | `/cds:prototype` | 2: three HTML versions behind a picker, looped until one is approved |
| canvas | `/cds:canvas` | 6 and 6b: feature canvas, checked against the prototype |

## Install

The repo is its own marketplace (`.claude-plugin/marketplace.json`) and `.claude/settings.json`
enables `cds@my-farm`, so a Claude Code session in this repo loads it after trusting the folder.
By hand: `/plugin marketplace add .` then `/plugin install cds@my-farm`.

Check it with `claude plugin validate plugins/cds`.
