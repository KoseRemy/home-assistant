from fastapi import FastAPI, HTTPException, status, Path
from typing import Optional
from pydantic import BaseModel
import requests

# Imports for loading .env and loading the key.
import os
from dotenv import load_dotenv
load_dotenv()

from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError

SCOPES = [
    "https://www.googleapis.com/auth/calendar.events.readonly",
    "https://www.googleapis.com/auth/gmail.messages.readonly",
]

app = FastAPI() 
# RUN BELOW TO RUN BACKEND IN ISOLATE
# cd backend
# venv\Scripts\activate
# uvicorn api:app --reload --port 8000    >     Server to run FastAPI

# Endpoint from GOOGLE WEATHER.
# ENDPOINT FROM PTV Live Locations.
# Endpoint from Container AI.




# Test
@app.get("/api/hello") # http://127.0.0.1:8000/api/hello
def hello():
    return {"message": "hello"}

@app.get("/api/weather") # http://127.0.0.1:8000/api/weather
def get_weather():
    params = {
        "latitude": -37.60,
        "longitude": 144.94,
        "daily": "temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max,weather_code,sunrise,sunset",
        "hourly": "temperature_2m,precipitation_probability,uv_index,weather_code",
        "timezone": "auto",
        "forecast_days": 7,
    }
    response = requests.get("https://api.open-meteo.com/v1/forecast", params=params)
    return response.json()

def get_google_creds():
    creds = None
    if os.path.exists("token.json"):
        creds = Credentials.from_authorized_user_file("token.json", SCOPES)
    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
    else:
      flow = InstalledAppFlow.from_client_secrets_file(
          "oAuth.json", SCOPES
      )
      creds = flow.run_local_server(port=0)
    with open("token.json", "w") as token:
      token.write(creds.to_json())
    return creds

@app.get("/api/gmail") # http://127.0.0.1:8000/api/gmail
def get_gmail():
  get_google_creds()
  try:
    service = build("gmail", "v1", credentials=creds)
    MAX_RESULTS = 5
    results = service.users().messages().list(userId="me", labelIds=["INBOX"], maxResults=MAX_RESULTS).execute() # API Call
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
    return {"error": str(os.error)}

