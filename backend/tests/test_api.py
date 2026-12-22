import os
from unittest.mock import patch, MagicMock

os.environ.setdefault("ALLOWED_ORIGINS", "http://localhost:3000")
os.environ.setdefault("HOME_LATITUDE", "-37.81")
os.environ.setdefault("HOME_LONGITUDE", "144.96")

from fastapi.testclient import TestClient
from api import app

client = TestClient(app)

def test_background_returns_10_images():
    response = client.get("/api/background")
    assert response.status_code == 200
    images = response.json()
    assert len(images) == 10
    for url in images:
        assert url.startswith("https://picsum.photos/seed/")

def test_unknown_trip_location():
    response = client.get("/api/travelTo/not-a-real-place")
    assert response.status_code != 500