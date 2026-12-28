# Home Assistant Dashboard
This is a personal self-hosted home dashboard built for my own convenience and runs fully on my Ubuntu server. This is intended for my arm mounted tablet. This project displays google inbox, google calendar, homelab server status, public transport trips, random live stream picker and runs on my home server with docker.

## Why
This project was built mainly for own personal convenience and to practice and learn many things such as Docker, homelabbing working with APIs, environment variables, CI/CD github actions, secrets and to learn a bit about networking.

## Tech Stack
| Part | Tech |
|---|---|
| Frontend | Next.js (React), Tailwind CSS |
| Backend | Python, FastAPI, Uvicorn |
| APIs | Open-Meteo, Gmail API, Google Calendar API, Transitous (public transport), YouTube Data API, Lorem Picsum (images) |
| Deployment | Docker, Docker Compose, Nginx (reverse proxy), Ubuntu home server |
| CI/CD | GitHub Actions (self-hosted runner, auto-deploys on every push) |
| AI | Qwen via Ollama |

## Features
- Displays upcoming calendar events
- Displays current Gmail inbox
- Displays weather summary (current, today, hourly and weekly)
- Clothing suggestions for the day from a self-hosted LLM
- PTV trip planning options + "leave in" countdown timer and alarm so I know when to leave.
- Current RMIT teaching week,
- Random live stream picker (YouTube)
- Rotating background images
- Auto-deploys to the home server on every push (GH Actions)

## What this project covers
- **Full-stack development:** Next.js frontend talking to a Python FastAPI backend through a REST API.
- **Third-party APIs:** Gmail, Google Calendar, Open-Meteo and Transitous, joined into one dashboard.
- **Authentication:** Google OAuth 2.0 with tokens stored and refreshed server-side.
- **Secrets management:** `.env` files and credentials kept out of Git and out of images, passed in at runtime instead.
- **Homelab deployment:** 
    - Self-hosted on my Ubuntu server
    - Connected over SSH, with a DHCP reserved IP
    - NGINX reverse proxy routing everything via one port.
- **Docker:** Containerized frontend, backend, local llm(qwen), Nginx, enabled using Docker networks.
- **Networking and security:** firewall rules (ufw), CORS, local-network-only access.
- **Database** : None necessary

## Diagram
![alt text](image-1.png)

## API endpoints
| Endpoint | Returns |
|---|---|
| `GET /api/weather` | Current, hourly and 7-day forecast |
| `GET /api/emails` | Latest inbox emails |
| `GET /api/calendar` | Upcoming calendar events |
| `GET /api/travelTo/{location}` | Trip options from home to a saved destination |
| `GET /api/background` | A list of background image URLs |
| `GET /api/outfit` | AI outfit suggestion based on the weather (Ollama) |
| `GET /api/rmit-week` | Current RMIT teaching week |
| `GET /api/live` | A random live stream video ID (YouTube) |

## Attribution
- Trip data: [Transitous](https://transitous.org/sources/) · © OpenStreetMap contributors
- Weather: [Open-Meteo](https://open-meteo.com/)
- Background images: [Lorem Picsum](https://picsum.photos/)
 
## License 
MIT