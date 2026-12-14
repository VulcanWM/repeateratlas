# RepeaterAtlas

RepeaterAtlas is an interactive website where you can explore the UK's amateur radio repeater network.

Each repeater is displayed as a marker on the map, with its colour corresponding to its frequency band.

You can:

- Filter repeaters by frequency band, operational status and supported modes.
- Apply multiple types of filters simultaneously.
- Click on a repeater to view its callsign, location, TX and RX frequencies, operational status and supported modes.

The repeater data was provided by [UKRepeaters](https://ukrepeater.net/), who gave me permission to use their data for this project.

The website was built using Next.js, TypeScript, Tailwind CSS and MapLibre GL JS.

You can see it working at https://repeateratlas-uk.vercel.app/

This is how it looks like:
![image](public/output.png)

## Running locally

Clone the repository, install the dependencies and start the development server:

```bash
pnpm install
pnpm dev
```