# Architecture rules
- Keep products and hospital services in the public catalog table, separated by category with unique positive slots and server-validated admin writes; retain ten reusable starter slots and allow expansion.
- Share catalog detail, contact registration and session-cart components across both categories; calculate amounts in integer cents from current catalog prices to avoid rounding drift and stale stored prices.
- Purchase registration is contact information, not authenticated identity: store it privately with insert-only public access and retain it only for the browser session; WhatsApp links cannot select or verify the sender account.
- Keep catalog browsing public and request contact only at checkout; expose a real WhatsApp link after saving so popup blocking cannot discard the request.
- Store gallery paths on the catalog item with a backward-compatible cover; sign only referenced public catalog images through the existing server image function.
- Share stable published URLs, using native file sharing for image-plus-text where supported and explicit download/copy fallbacks elsewhere; static SPA heads cannot supply per-item previews to non-JavaScript social crawlers.
- Service video slots use the existing admin-protected site settings and a dedicated private storage bucket with public signed reads; refresh signed links before expiry and use native inline video controls.
- Keep executable tests outside src so test-runner modules are not included in the browser TypeScript project.
- Derive monthly visit reports from timestamp ranges in America/Sao_Paulo without deleting history or scheduled resets; referrers indicate source platforms, not personal identity.