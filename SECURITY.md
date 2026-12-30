# Security

The page uses a strict local-only CSP:
`default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self';
connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'`.

This blocks external scripts, inline styles/scripts and remote connections.
It cannot set `frame-ancestors` or HSTS because GitHub Pages controls HTTP
headers and does not apply those directives from a `<meta>` element.
