# nightshift-sandbox-app

This repo is a **deliberately outdated** sample app used by the Night Shift dependency agents as an upgrade target. Its dependencies are pinned to old exact versions on purpose. Do not upgrade them by hand.

| Package | Pinned version |
| ------- | -------------- |
| express | 4.18.2 |
| lodash  | 4.17.20 |
| dayjs   | 1.10.4 |
| uuid    | 8.3.2 |
| semver  | 7.3.5 |
| chalk   | 4.1.2 |
| mime    | 1.6.0 |

## Usage

Requires Node.js 22+.

```sh
npm install
npm test
npm start   # listens on PORT (default 3000)
```

## Endpoints

- `GET /health`
- `GET /slug?text=Hello World` (lodash `kebabCase`)
- `GET /days-until?date=2030-01-01` (dayjs)
- `POST /id` (uuid v4)
- `GET /satisfies?version=1.2.3&range=^1.0.0` (semver)
- `GET /mime?file=report.pdf` (mime v1 `lookup`)
