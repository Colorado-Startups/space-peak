# Where data lives

| Data | File | Code |
| --- | --- | --- |
| Organisations | `data/orgs/`, one YAML file each | Migrated into `sites/space-peak/pack/anchors.json` in `Colorado-Startups/website` |
| Mountain claims | `02_substance/claims_register.md` | Checked by `04_tools/space_peak_claims.py` |
| Map summits and roads | `03_deliverables/map/` | Built by `04_tools/space_peak_map.py` |
| Brand tokens | `01_doctrine/tokens.css` | Read by `04_tools/space_peak_cards.py` |

```mermaid
flowchart LR
  O["data/orgs/"] -- "migrated to" --> W["Colorado-Startups/website<br/>sites/space-peak/pack/anchors.json"]
  R["02_substance/claims_register.md"] -- "checked by" --> P["04_tools/space_peak_claims.py"]
  M["04_tools/space_peak_map.py"] -- builds --> MD["03_deliverables/map/"]
  T["01_doctrine/tokens.css"] -- "read by" --> C["04_tools/space_peak_cards.py"]
```

The [README](../README.md) draws how this data feeds the shared regional build.
