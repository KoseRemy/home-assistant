# Home Assistant Dashboard
This is a personal self-hosted home assistant dashboard built for an arm mounted tablet. This project shows a days summary including weather, weather by time, google inbox, google calendar, public transport trips and notifications and runs on my home server with docker.

## Why
This project was built mainly for own personal convenience and to practice Docker, homelabbing working with APIs and environment variables, secrets and to learn abit about networking.

## Tech Stack
| Part | Tech |
|---|---|
| Frontend | Next.js (React), Tailwind CSS |
| Backend | Python, FastAPI, Uvicorn |
| Deployment | Docker, Docker Compose, Ubuntu home server |
| APIs | Open-Meteo, Gmail API, Google Calendar API, Transitous, Lorem Picsum |

## What this project covers
- **Full-stack development:** Next.js frontend talking to a Python FastAPI backend through a REST API.
- **Third-party APIs:** Gmail, Google Calendar, Open-Meteo and Transitous, joined into one dashboard.
- **Authentication:** Google OAuth 2.0 with tokens stored and refreshed server-side.
- **Docker:** separate containers for frontend and backend, run together with Docker Compose.
- **Secrets management:** `.env` files and credentials kept out of Git and out of images, passed in at runtime.
- **Homelab deployment:** self-hosted on an Ubuntu server, reached over SSH, with a reserved IP.
- **Networking and security:** firewall rules (ufw), CORS, and local-network-only access.
- **Database** : None necessary

## gitdiragram
![alt text](image.png)

## API endpoints
| Endpoint | Returns |
|---|---|
| `GET /api/weather` | Current, hourly and daily forecast |
| `GET /api/emails` | Latest inbox emails |
| `GET /api/calendar` | Upcoming calendar events |
| `GET /api/travelTo/{location}` | Trip options from home to a saved destination |
| `GET /api/background` | A list of background image URLs |

## Attribution
- Trip data: [Transitous](https://transitous.org/sources/) · © OpenStreetMap contributors
- Weather: [Open-Meteo](https://open-meteo.com/)
- Background images: [Lorem Picsum](https://picsum.photos/)
 
## License 
MIT