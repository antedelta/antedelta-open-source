# Third-party notices

The MIT license in `LICENSE` applies to Ante Delta's original source code. Dependencies retain their own copyrights and licenses. Exact package versions are recorded in `package-lock.json`; preserve the license and notice files supplied with those packages when redistributing them.

## Main dependencies

| Project | License | Upstream |
| --- | --- | --- |
| Next.js | MIT | https://github.com/vercel/next.js |
| React and React DOM | MIT | https://github.com/facebook/react |
| Recharts | MIT | https://github.com/recharts/recharts |
| Lucide | ISC; Feather-derived icons also carry MIT notices | https://lucide.dev/license/ |
| Playwright | Apache-2.0 | https://github.com/microsoft/playwright |
| TypeScript | Apache-2.0 | https://github.com/microsoft/TypeScript |

Lucide includes work by Lucide Icons and Contributors and icons derived from Feather by Cole Bemis. Retain both applicable upstream notices.

Transitive packages have additional licenses. For example, Sharp uses Apache-2.0, and some optional libvips packages carry LGPL-3.0-or-later terms. This summary does not replace the licenses distributed with the installed packages.

## Exchange-rate data

The optional EUR/USD lookup uses [Frankfurter](https://frankfurter.dev/) with the ECB provider. This external data service is separate from the project's source-code license.
