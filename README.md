# YouMeOS Microverse

> **Powering your digital footprint with a sovereign, self-contained mini-verse. (Yes, it is bigger on the inside.)**

YouMeOS Microverse transforms your personal digital presence into an ancient-futuristic, 3D spatial operating system. Layered atop a modern, ultra-lean web stack, it turns disconnected bookmarks, tools, media, and notes into an interactive, spatial universe where every user is a sovereign Star, and specialized applications ("Sparks") orbit your Sun.

---

## The Concept: Spatial, Sovereign, and Connected

Traditional dashboards present your digital life as static tables and flat 2D link directories. YouMeOS reimagines the web as an interactive environment:

1. **3D Spatial WebTop**: Uses Three.js and WebGL to place your apps, files, and tools into an interactive 3D cosmos rather than flat admin pages.
2. **Sovereign Blackbox Node**: Encapsulates your entire environment into a private, single-tenant container running FrankenPHP and SQLite. Your data remains completely yours, running locally without external cloud dependencies.
3. **Connected Webwork**: Each Microverse instance operates as an independent node, designed to connect and federate with other personal nodes across the web without central corporate gatekeepers.
4. **The Temporal Dimension (Roadmap)**: Connecting 3D space with an interactive chronological timeline, allowing you to track how your ideas, media, and connections evolve across time.

---

## Why YouMeOS Microverse?

- **Digital Sovereignty**: Own your identity, content, and application hub in a single self-hosted node. No corporate silos, no tracking feeds, no vendor lock-in.
- **Ultra-Lean Runtime**: Powered by **FrankenPHP** and native **SQLite**. Boots in seconds with minimal RAM consumption: no bulky MySQL or MariaDB container needed.
- **3D Spatial WebTop**: An immersive WebGL starfield and glassmorphic desktop interface ("Event Horizon" and "Compass") built with Vue 3, Three.js, and custom web components.
- **Run Anywhere**: Deploy in a single command using Docker Compose, or run it directly on Windows, macOS, or Linux using the cross-platform Desktop app with an embedded runtime.
- **Extensible via Sparks**: Build or install modular satellite applications ("Sparks") using standard WordPress plugin architecture with custom windowing manifests.

---

## Quick Start: Docker

Run the entire YouMeOS Microverse cluster in a single lightweight container:

```bash
# Clone the repository
git clone https://github.com/YouMeOS/youmeos-microverse.git
cd youmeos-microverse

# Configure environment variables
cp docker/.env.example .env

# Launch the microverse
docker compose up -d
```

Visit `http://youmeos.localhost` (or `https://my.youmeos.com`) to complete setup and enter your Youniverse.

---

## Quick Start: Desktop App

YouMeOS Microverse includes a native desktop application with an integrated system tray controller and control panel:

```bash
# Install dependencies
pnpm install

# Build binaries and UI
pnpm run build

# Start desktop app in development mode
pnpm run dev
```

The desktop app can orchestrate local Docker containers (`DockerEngine`) or run the bundled portable FrankenPHP binary directly (`EmbeddedEngine`) for zero-dependency standalone installs.

### Packaging Installers

```bash
pnpm package
```

Generates native installers in `dist/`:
- **Windows**: `.exe` (NSIS Installer), `.msi`
- **macOS**: `.dmg`
- **Linux**: `.AppImage`, `.deb`

---

## Plugin & Spark Management

On first start the desktop app downloads WordPress and the required YouMeOS plugins (`xophz-compass` and `xophz-compass-event-horizon`) into the profile, so it needs an internet connection once. Release builds do not bundle these plugins.

In a development checkout, YouMeOS Microverse plugins are managed via Composer and local synchronizers:

```bash
# Update all YouMeOS plugins to their latest versions
bash scripts/update-plugins.sh

# Or via npm script:
pnpm run update:plugins
```

If Composer is not installed on your host system, `scripts/update-plugins.sh` automatically runs Composer inside a transient Docker container without requiring local PHP or Composer installations.

---

## Building Your Own Plugins ("Sparks")

Sparks are modular web applications that orbit your Sun and open as floating desktop windows in the 3D WebTop.

To start developing your own Spark:
- **Developer Guide**: [docs/guides/building-sparks.md](docs/guides/building-sparks.md)
- **Manifest Reference**: [docs/reference/spark-manifest-spec.md](docs/reference/spark-manifest-spec.md)

---

## Project Structure

```
youmeos-microverse/
├── composer.json               # Root Composer config (WPackagist + YouMeOS plugins)
├── composer.lock               # Pinned package lockfile
├── docker-compose.yml          # Root Docker Compose (FrankenPHP + SQLite single container)
├── .env.example                # Environment variable template
├── scripts/
│   ├── download-binaries.mjs   # Embedded FrankenPHP binary downloader
│   └── update-plugins.sh       # Composer update runner (Host / Docker hybrid)
├── docs/                       # Project documentation
│   ├── CHANGELOG.md            # Platform changelog
│   ├── guides/                 # Developer guides (Sparks, workflows)
│   └── reference/              # Technical schemas and specs
├── docker/                     # Docker build assets & configs
│   ├── os/Dockerfile           # Microverse FrankenPHP container build
│   └── nginx/                  # Optional reverse proxy & SSL config
├── src/                        # Electron Desktop App & Engines
│   ├── main/                   # Electron main process & engine manager
│   │   ├── engine/             # Engine abstraction (DockerEngine & EmbeddedEngine)
│   │   ├── tray.ts             # System tray management
│   │   └── updater.ts          # Automatic updates
│   ├── preload/                # Secure IPC bridge (contextBridge)
│   └── renderer/               # Desktop Control Panel UI (Vue 3 + Vite)
├── data/                       # Embedded binaries & SQLite storage
└── wp-content/                 # WordPress plugins, themes, and MU plugins
    ├── mu-plugins/             # Core system bridges (BlackBOX Bedrock)
    ├── plugins/                # Compass engine, Event Horizon portal, SQLite
    └── themes/                 # Xophz Magic Hat theme
```

---

## Architecture & Technology Stack

- **Server Runtime**: [FrankenPHP](https://frankenphp.dev/) running Caddy with early hints and automated HTTPS.
- **Database**: Native SQLite engine integration via `sqlite-database-integration` (zero database server overhead).
- **Desktop Shell**: [Electron](https://www.electronjs.org/) + [TypeScript](https://www.typescriptlang.org/) + [Vite](https://vitejs.dev/) + [Vue 3](https://vuejs.org/).
- **WebTop Portal**: [Three.js](https://threejs.org/) 3D WebGL engine with GLSL starfield shaders and dynamic window manager.
- **Design System**: Starship UI with dark mode, glassmorphism, and neon cyan accents.
