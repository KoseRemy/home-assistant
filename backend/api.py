from fastapi import FastAPI, HTTPException, status, Path
from typing import Optional
from pydantic import BaseModel
import requests

# Imports for loading .env and loading the key.
import os
from dotenv import load_dotenv
load_dotenv()

app = FastAPI() 

# uvicorn api:app --reload --port 8000    >     Server to run FastAPI

# Endpoint from GOOGLE WEATHER.
# ENDPOINT FROM PTV Live Locations.
# Endpoint from Container AI.

# Test
@app.get("/api/hello") # http://127.0.0.1:8000/api/hello
def hello():
    return {"message": "hello"}

@app.get("/api/nasaTest") # http://127.0.0.1:8000/api/nasaTest
def nasaTest():
    api_key = os.getenv("NASA_API_KEY")
    response = requests.get(f"https://science.nasa.gov/wp-json/wp/v2/apod-basic/?api_key={api_key}")
    return response.json()
