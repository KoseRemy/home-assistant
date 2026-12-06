from fastapi import FastAPI, HTTPException, status, Path
from typing import Optional
from pydantic import BaseModel
import requests

# Imports for loading .env and loading the key.
import os
from dotenv import load_dotenv
load_dotenv()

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

@app.get("/api/nasaTest") # http://127.0.0.1:8000/api/nasaTest
def nasaTest():
    api_key = os.getenv("NASA_API_KEY")
    response = requests.get(f"https://science.nasa.gov/wp-json/wp/v2/apod-basic/?api_key={api_key}")
    return response.json()
