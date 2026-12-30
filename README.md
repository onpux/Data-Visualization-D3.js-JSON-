# Data Visualization with D3

## Problem
Demonstrate responsive, keyboard-accessible D3 visualizations without mutable
CDNs or remote datasets.

## Technical decisions
- D3 7.9.0 is vendored locally; see `vendor/THIRD_PARTY_NOTICES.md`.
- Data is synthetic and documented in `DATA_SOURCES.md`.
- SVG uses `viewBox`, `.text()` and `.attr()`; there is no `.html()` or `.style()`.
- HTML tables provide an accessible equivalent for keyboard and assistive users.

## Limitations
- The charts do not claim real trade, wage or measured activity values.
- Dataset validation checks required columns and numeric types, not a formal schema.

## Verification

```bash
python3 -m unittest discover -s tests -v
node --check data_visualization.js
```

## CSP

The page uses a meta CSP with `script-src 'self'`, `style-src 'self'` and
`connect-src 'self'`. GitHub Pages cannot deliver `frame-ancestors` or HSTS
through repository files; see `SECURITY.md`.
