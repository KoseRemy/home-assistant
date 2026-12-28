from fastapi import FastAPI, HTTPException, status, Path
from typing import Optional
from pydantic import BaseModel
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError
from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI, HTTPException
from zoneinfo import ZoneInfo
import random

import requests
import importlib
import datetime

# LOCATION HANDLING ---------------------------
import os
from dotenv import load_dotenv
load_dotenv()

HOME_LATITUDE = float(os.getenv("LATITUDE"))
HOME_LONGITUDE = float(os.getenv("LONGITUDE"))
OLLAMA_URL = os.getenv("OLLAMA_URL")


# ---------------------------------------------

SCOPES = [
    "https://www.googleapis.com/auth/calendar.events.readonly",
    "https://www.googleapis.com/auth/gmail.messages.readonly",
]

load_dotenv("CORS_allowed_origins.txt")
ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS").split(",")
app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["GET"],
)
# RUN BELOW TO RUN BACKEND IN ISOLATE
# cd backend
# venv\Scripts\activate
# uvicorn api:app --reload --port 8000    >     Server to run FastAPI


# Hard Set PTV Locations
weather_result_saved = ""
#https://api.transitous.org/api/v6/plan?fromPlace=-37.101,144.102312312&toPlace=-37.8100,144.9628&numItineraries=3
@app.get("/api/travelTo/{location}") #http://127.0.0.1:8000/api/travelTo/melbourne-central
def get_travel(location : str):
    TRIP_LOCATIONS = {
        "melbourne-central" : { "LATITUDE" : -37.8100, "LONGITUDE" : 144.9628},
        "south-yarra"       : { "LATITUDE" : -37.8384, "LONGITUDE" : 144.9925},
        "flinders-street"   : { "LATITUDE" : -37.8183, "LONGITUDE" : 144.9671},
        }
    if location not in TRIP_LOCATIONS:
        raise HTTPException(status_code=404, detail="Unknown location")
    TARGET_LAT  = TRIP_LOCATIONS[location]["LATITUDE" ]
    TARGET_LONG = TRIP_LOCATIONS[location]["LONGITUDE"] 
    MAX_TRAVEL_TIME_IN_MINS = 120
    MIN_TRANSFER_TIME_IN_MINS = 5
    headers = {"User-Agent" : "HomeDashboard/0.1 (r.m.kasym@gmail.com)",}
    params = {
        "fromPlace"       : f"{HOME_LATITUDE},{HOME_LONGITUDE}",
        "toPlace"         : f"{TARGET_LAT},{TARGET_LONG}",
        "minTransferTime" : MIN_TRANSFER_TIME_IN_MINS,
        "maxTravelTime"   : MAX_TRAVEL_TIME_IN_MINS,
        "numItineraries"  : 8
    }
    response = requests.get("https://api.transitous.org/api/v6/plan", params=params, headers=headers)
    return response.json()

@app.get("/api/rmit-week") # http://127.0.0.1:8000/api/rmit-week
def get_rmit_week():
    melbourne = ZoneInfo("Australia/Melbourne")
    today = datetime.datetime.now(melbourne).date()
    current_label = "No week"

    with open("local-llm-context/rmit-weeks.txt") as file:
        for line in file:
            line = line.strip()

            if line == "" or line.startswith("#"):
                continue

            date_text, label = line.split(",")
            monday = datetime.date.fromisoformat(date_text)

            if monday <= today:
                current_label = label

    if (today - monday).days > 6 and current_label == label:
        current_label = "No week"
    return {"week": current_label}

YOUTUBE_KEY = os.getenv("YOUTUBE_API")

@app.get("/api/connectivity") # Runs frequently to indicate if its up
def get_connection():
    return "true"

@app.get("/api/live")
def get_live():
    MAX_RESULTS = 10
    CAM_OPTIONS = [
        # Cities
        "Tokyo", "Kyoto", "Osaka", "Seoul", "Shibuya crossing", "Hong Kong",
        "Singapore", "Bangkok", "Taipei", "Dubai", "Istanbul", "Jerusalem",
        "Paris", "London", "Amsterdam", "Venice", "Rome", "Prague", "Barcelona",
        "Lisbon", "Dublin", "Edinburgh", "Reykjavik", "Oslo", "Stockholm",
        "New York Times Square", "Chicago", "Las Vegas", "San Francisco",
        "Miami Beach", "New Orleans", "Toronto", "Vancouver", "Rio de Janeiro",
        "Buenos Aires", "Mexico City", "Havana", "Sydney Harbour", "Melbourne",
        "Auckland",

        # Wildlife
        "African safari waterhole", "Namibia waterhole", "Kenya wildlife",
        "eagle nest", "bald eagle nest", "panda", "penguin", "polar bear",
        "aquarium", "coral reef", "jellyfish", "bird feeder", "owl nest",
        "elephant", "giraffe", "otter", "koala", "puppy", "kitten",
    ]
    url = "https://www.googleapis.com/youtube/v3/search"
    params = {
        "part": "snippet",
        "eventType": "live",
        "type": "video",
        "q": f"{random.choice(CAM_OPTIONS)} live cam",
        "maxResults": MAX_RESULTS,
        "key": YOUTUBE_KEY,
    }
    response = requests.get(url, params=params)
    data = response.json()

    print(data)
    item = random.choice(data["items"])

    return {"videoId": item["id"]["videoId"]}

@app.get("/api/outfit")
def get_ai_outfit():
    load_dotenv("local-llm-context/ai-suggestion-config.txt")
    CONTEXT       = os.getenv("CONTEXT")
    CONDITIONS    = os.getenv("CONDITIONS")
    TIMING_WINDOW = os.getenv("TIMING_WINDOW")
    LLM_MODEL     = os.getenv("LLM_MODEL")

    hourly = "" 
    if not weather_result_saved:
        hourly = get_weather()["hourly"]
    else :
        hourly = weather_result_saved

    # Turn each hour into one short line
    WEATHER_INFORMATION = ""
    melbourne = ZoneInfo("Australia/Melbourne")
    current_hour = datetime.datetime.now(melbourne).strftime("%Y-%m-%dT%H:00")

    start = hourly["time"].index(current_hour)
    for i in range(start, start + 5):
        hour  = hourly["time"][i][11:16]
        temp  = hourly["temperature_2m"][i]
        rain  = hourly["precipitation_probability"][i]
        wind  = hourly["wind_speed_10m"][i]
        uv    = hourly["uv_index"][i]
        WEATHER_INFORMATION += f"{hour}: {temp}°C, {rain}% rain, wind {wind} km/h, UV {uv}\n"

    params = {
        "model" : LLM_MODEL,
        "prompt": WEATHER_INFORMATION,
        "system": CONTEXT + CONDITIONS + TIMING_WINDOW,
        "stream": False,
        "think": False,           # skip the reasoning step
        "keep_alive": "30m",
        "options": {
            "num_predict": 30,    # cap the reply length (one sentence)
            "num_ctx": 2048 
        }
    }
    llm_reply = requests.post( OLLAMA_URL + "/api/generate", json=params)
    return {"outfit": llm_reply.json()["response"]}

@app.get("/api/weather") # http://127.0.0.1:8000/api/weather
def get_weather():
    params = {
        "latitude": HOME_LATITUDE,
        "longitude": HOME_LONGITUDE,
        "daily": "temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max,weather_code,sunrise,sunset",
        "hourly": "temperature_2m,precipitation_probability,uv_index,weather_code,wind_speed_10m",
        "timezone": "auto",
        "forecast_days": 7,
        "current": "temperature_2m,weather_code",
    }
    global weather_result_saved
    response = requests.get("https://api.open-meteo.com/v1/forecast", params=params)
    data = response.json()
    weather_result_saved = data["hourly"]
    return data

def get_google_creds():
    creds = None
    if os.path.exists("token.json"):
        creds = Credentials.from_authorized_user_file("token.json", SCOPES)
    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            request = importlib.import_module("google.auth.transport.requests").Request()
            creds.refresh(request)
        else:
            flow = InstalledAppFlow.from_client_secrets_file(
                "oAuth.json", SCOPES
            )
            creds = flow.run_local_server(port=0)
        with open("token.json", "w") as token:
            token.write(creds.to_json())
    return creds

@app.get("/api/calendar") # http://127.0.0.1:8000/api/calendar
def get_calendar():
  creds = get_google_creds()
  try:
    service = build("calendar", "v3", credentials=creds)

    # Call the Calendar API
    now = datetime.datetime.now(tz=datetime.timezone.utc).isoformat()
    print("Getting the upcoming 10 events")
    events_result = (
        service.events()
        .list(
            calendarId="primary",
            timeMin=now,
            maxResults=15,
            singleEvents=True,
            orderBy="startTime",
        )
        .execute()
    )
    events = events_result.get("items", [])
    results = []
    for event in events:
      results.append({
        "id": event.get("id"),
        "summary": event.get("summary"),
        "start": event.get("start").get("dateTime", event.get("start").get("date")), #dateTime if exists, else gets date
        "end": event.get("end").get("dateTime", event.get("end").get("date")), #dateTime if exists, else gets date
         "location" : event.get("location")
      })

    return results
  except HttpError as error:
    return {"error": str(error)}


@app.get("/api/emails") # http://127.0.0.1:8000/api/emails
def get_emails():
  creds = get_google_creds()
  try:
    service = build("gmail", "v1", credentials=creds)
    EMAIL_MAX_RESULTS = 15
    results = service.users().messages().list(userId="me", labelIds=["INBOX"], maxResults=EMAIL_MAX_RESULTS).execute() # API Call
    email = results.get("messages", [])

    emails = []
    for message in email:
        full_message = service.users().messages().get(
           userId="me", 
           id=message["id"], 
           format="metadata", 
           metadataHeaders=["From", "Subject", "Date"]
           ).execute()

        ## Formats email into dictionary of these keys emails = {Snippet,From,Subject,Data}
        details = {"snippet": full_message.get("snippet", "")}
        for header in full_message["payload"]["headers"]: # Iterates over all headers
            details[header["name"]] = header["value"]

        emails.append(details)
    return emails
  except HttpError as error:
    return {"error": str(error)}

NASA_API_KEY = os.getenv("NASA_KEY")

import random  # put this with your other imports at the top

@app.get("/api/background") # http://127.0.0.1:8000/api/background
def get_background():
    images = []

    for i in range(10):
        seed = random.randint(1, 100000)
        images.append(f"https://picsum.photos/seed/{seed}/1920/1080")

    return images