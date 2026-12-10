"use client";
import { useState, useEffect } from "react";
const currDate           = new Date();
const currDateChecks     = currDate.toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short" })
const tomorrow           = new Date(currDate); tomorrow.setDate(tomorrow.getDate() + 1);
const tomorrowDateChecks = tomorrow.toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short" });

// DETERMINES LIST OF HOURS TO DISPLAY IN CURRENT DAY FORECAST IN 24HR TIME.
const weatherHourIndex = [
  6,8,10,12,
  13,14,15,16,17,18,19,20,21
];
const USERNAME = "Remy";
const tabs = ["Dashboard", "Weather", "PTV", "Calendar", "Settings"];

const today = {
  name: USERNAME,
  date: currDate.toLocaleDateString("en-AU", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }),
  rmitWeek: "Week x",
};

const weatherCodes = {
  0:  { icon: "☀️", label: "Clear sky" },
  1:  { icon: "🌤️", label: "Mainly clear" },
  2:  { icon: "⛅", label: "Partly cloudy" },
  3:  { icon: "☁️", label: "Overcast" },
  45: { icon: "🌫️", label: "Fog" },
  48: { icon: "🌫️", label: "Rime fog" },
  51: { icon: "🌦️", label: "Light drizzle" },
  53: { icon: "🌦️", label: "Drizzle" },
  55: { icon: "🌧️", label: "Heavy drizzle" },
  56: { icon: "🌧️", label: "Light freezing drizzle" },
  57: { icon: "🌧️", label: "Freezing drizzle" },
  61: { icon: "🌦️", label: "Light rain" },
  63: { icon: "🌧️", label: "Rain" },
  65: { icon: "🌧️", label: "Heavy rain" },
  66: { icon: "🌧️", label: "Light freezing rain" },
  67: { icon: "🌧️", label: "Freezing rain" },
  71: { icon: "🌨️", label: "Light snow" },
  73: { icon: "🌨️", label: "Snow" },
  75: { icon: "❄️", label: "Heavy snow" },
  77: { icon: "🌨️", label: "Snow grains" },
  80: { icon: "🌦️", label: "Light showers" },
  81: { icon: "🌧️", label: "Showers" },
  82: { icon: "⛈️", label: "Violent showers" },
  85: { icon: "🌨️", label: "Light snow showers" },
  86: { icon: "❄️", label: "Snow showers" },
  95: { icon: "⛈️", label: "Thunderstorm" },
  96: { icon: "⛈️", label: "Thunderstorm with hail" },
  99: { icon: "⛈️", label: "Severe thunderstorm with hail" },
};

// Note to self : AI recommends to bring umbrella or outfit if I were to leave from NOW.
const outfit = "T-shirt and shorts. Bring sunscreen, UV is very high this afternoon.";

const ptvOptions = [
  { id: 1, place: "RMIT", departs: "8:12am", arrives: "9:05am" },
  { id: 2, place: "Melbourne Central", departs: "8:32am", arrives: "9:20am" },
  { id: 3, place: "Gym", departs: "5:40pm", arrives: "5:55pm" },
  { id: 4, place: "Southern Cross", departs: "6:02pm", arrives: "6:50pm" },
];

export default function Home() {
  const [currentHour, setCurrentHour] = useState(0);
  const [currentWeather, setCurrentWeather] = useState({temperature_2m: "", weather_code: "", is_day: 1});
  const [currentWeatherDay, setCurrentWeatherDay] = useState(0);
  const [weather, setWeather] = useState(null);
  const [weatherByDay, setWeatherByDay] = useState(null);
  const [todayWeather, setTodayWeather] = useState({
    tempHigh      : "",
    tempLow       : "",
    rainChance    : "",
    uvIndex       : "",
    weatherIcon   : "",
    sunriseTime   : "",
    sunsetTime    : "",
    weatherHourly : [],
    weatherHourlyCodes    : [],
    weatherSelections     : [],
    weatherIconSelections : [],
    }
  );
  
  const [calendar, setCalendar] = useState([]);
  async function fetchCalendar() {
    const response = await fetch("http://localhost:8000/api/calendar")
    const data = await response.json();

    let calendarCollection = [];
    for (let i = 0; i < data.length; i++) {
      let i_startTime = data[i].start.includes("T")
        ? new Date(data[i].start).toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit" })
        : "All day";
        
      let i_endTime = data[i].end.includes("T")
        ? new Date(data[i].end).toLocaleTimeString("en-AU", { 
            hour: "numeric",
            minute: "2-digit"
        })
        : "All day";

      let i_startDate = new Date(data[i].start).toLocaleDateString("en-AU", {
        weekday: "short", 
        day: "numeric", 
        month: "short" 
      })

      let i_endDate = new Date(data[i].end).toLocaleDateString("en-AU", {
        weekday: "short", 
        day: "numeric", 
        month: "short" 
      })

      let calendarEvent = {
        id        : data[i].id,
        title     : data[i].summary,
        startTime : i_startTime,
        endTime   : i_endTime,
        startDate : i_startDate,
        endDate   : i_endDate,
        location  : data[i].location
      };
      calendarCollection.push(calendarEvent);
    }
    setCalendar(calendarCollection);
  }

  const [travelOptions, setTravelOptions] = useState([]);
  async function getTravelOptions(location) {
    const response = await fetch(`http://localhost:8000/api/travelTo/${location}`)
    const data = await response.json();

    let travelCollection = [];
    for (let i = 0 ; i < data.itineraries.length ; i++){
      let travelOptionRaw = data.itineraries[i];
      let travelOptions = {
        id        : i,
        startTime : travelOptionRaw.startTime,
        endTime   : travelOptionRaw.endTime,
        duration  : travelOptionRaw.duration,
        legs      : [],
      }

      for (let j = 0 ; j < travelOptionRaw.legs.length ; j++){
        let legRaw = travelOptionRaw.legs[j];
        let legs = {
          mode        : legRaw.mode,
          displayName : legRaw.displayName,
          headSign    : legRaw.headsign,
          startTime   : legRaw.startTime,
          endTime     : legRaw.endTime,
          from        : legRaw.from.name,
          trackFrom   : legRaw.from.track,
          to          : legRaw.to.name,
          }
        travelOptions.legs.push(legs);
      }
      travelCollection.push(travelOptions);
    }
    setTravelOptions(travelCollection);
  }

  const [emails, setEmails] = useState([]);
  async function fetchEmail() {
    const response = await fetch("http://localhost:8000/api/emails")
    const data = await response.json();
    setEmails(data);
  }

  async function fetchWeather() {
    const response = await fetch("http://localhost:8000/api/weather")
    const data = await response.json();
    setWeather(data);
    setCurrentWeather(data.current);

    let weatherCollection = [];
    for (let i = 0 ; i < 3 ; i++) {
      let currWeather = {...todayWeather,
        tempHigh      : data.daily.temperature_2m_max[i],
        tempLow       : data.daily.temperature_2m_min[i],
        rainChance    : data.daily.precipitation_probability_max[i],
        uvIndex       : data.daily.uv_index_max[i],
        weatherIcon   : data.daily.weather_code[i],
        sunriseTime   : data.daily.sunrise[i],
        sunsetTime    : data.daily.sunset[i],
        weatherHourly : data.hourly.temperature_2m.slice(i*24, (i+1)*24),
        weatherHourlyCodes : data.hourly.weather_code.slice(i*24, (i+1)*24)
      }
      currWeather.day = i;

      // Collects select weather by specified hour -> Set the select hours in the array above.
      let weatherSelections = [];
      let weatherIconSelections = [];
      for (let j = 0 ; j < currWeather.weatherHourly.length ; j++) {
        if (weatherHourIndex.includes(j)){
          weatherSelections.push(currWeather.weatherHourly[j]);
          weatherIconSelections.push(currWeather.weatherHourlyCodes[j]);
        }
      }
      currWeather.weatherSelections = weatherSelections;
      currWeather.weatherIconSelections = weatherIconSelections;
      weatherCollection.push(currWeather);
    }
    setWeatherByDay(weatherCollection);
    setTodayWeather(weatherCollection[currentWeatherDay]);
  }

  useEffect(() => {
    setCurrentHour(new Date().getHours());
    fetchWeather();
    fetchEmail();
    fetchCalendar();
    // fetchPTV();

  }, []);

  

  return (
    <div className="min-h-screen bg-zinc-100 p-6 font-sans text-zinc-900">
      <nav className="mb-2 flex gap-2 rounded-lg border border-zinc-300 bg-white p-2">
        {tabs.map((tab) => (
          <span
            key={tab}
            className="rounded-md px-4 py-2 text-sm font-medium hover:bg-zinc-100"
          >
            {tab}
          </span>
        ))}
      </nav>

      <header className="mb-6 flex items-baseline gap-6">
        <h1 className="text-3xl font-semibold">Hello {today.name}</h1>
        <p className="text-zinc-600">
          {today.date} · {today.rmitWeek}
        </p>
      </header>

      {/* WEATHER */}
      <main className="grid grid-cols-3 gap-6">
        <section className="col-span-2 flex flex-col gap-5 rounded-lg border border-zinc-300 bg-white p-3">
          <div className="flex gap-6 mt-3">
            <div className="flex flex-1 flex-row gap-15">

              {/* WEATHER RIGHT NOW */}
              <div className="flex flex-col items-center ml-10">
                <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500 pb-2">Now</p>
                <span className="text-6xl">{weatherCodes[currentWeather.weather_code]?.icon}</span>
                <p className="text-lg font-semibold">{weatherCodes[currentWeather.weather_code]?.label}</p>
                <p className="text-lg font-semibold">{currentWeather.temperature_2m}°</p>
              </div>

              {/* WEATHER SUMMARY OF THE DAY */}
              <div className="flex flex-col items-center ">
                <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500 pb-2">Day summary</p>
                <span className="text-6xl">{weatherCodes[todayWeather.weatherIcon]?.icon}</span>
                <p className="text-lg font-semibold">{weatherCodes[todayWeather.weatherIcon]?.label}</p>
                <p className="text-lg font-semibold">{todayWeather.tempHigh}° / {todayWeather.tempLow}°</p>
                <p className="text-sm text-zinc-600">Rain {todayWeather.rainChance}% · UV {todayWeather.uvIndex}</p>
              </div>

            </div>

            <div className="w-1/3 rounded-md bg-zinc-50 p-3">
              <p className="text-sm font-semibold">Aito outfit recommendation</p>
              <p className="text-sm text-zinc-600">{outfit}</p>
            </div>
          </div>

          <div className="mt-auto flex justify-between rounded-md border border-zinc-200 px-6 py-6">
            {todayWeather.weatherSelections.map((temp, hour) => (
              <div key={hour} className="flex flex-col items-center text-sm">
                <span className="text-zinc-500">
                  {weatherHourIndex[hour] <= 12 ? 
                  <p>{weatherHourIndex[hour]   }AM </p> : 
                  <p>{weatherHourIndex[hour]-12}PM </p>
                  }
                </span>
                <span className="text-2xl mt-4">{weatherCodes[todayWeather.weatherIconSelections[hour]]?.icon}</span>
                <span className="text-lg mt-0">{temp}°</span>
              </div>
            ))}
          </div>
        </section>

        {/* EMAILS */}
        <section className="h-90 min-w-0 overflow-y-auto rounded-lg border border-zinc-300 bg-white p-5">
          <h2 className="mb-3 text-lg font-semibold">Inbox</h2>
          <ul className="flex flex-col gap-3">
            {emails.map((email, index) => (
              <li key={index} className="border-b border-zinc-100 pb-2 last:border-none">
                <p className="text-sm font-semibold">{email.From}</p>
                <p className="text-sm">{email.Subject}</p>
                <p className="truncate text-xs text-zinc-500">{email.snippet}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* PTV */}
        <section className="col-span-2 rounded-lg border border-zinc-300 bg-white p-5">
          <h2 className="text-lg font-semibold">PTV</h2>
          <p className="mb-4 text-sm text-zinc-600">Where to?</p>
          <div className="grid grid-cols-4 gap-4">
            {ptvOptions.map((option) => (
              <button
                key={option.id}
                className="h-30 flex flex-col items-start rounded-md border border-zinc-300 p-4 text-left hover:bg-zinc-50"
              >
                <span className="font-semibold">{option.place}</span>
                <span className="text-sm text-zinc-600">Leave {option.departs}</span>
                <span className="text-sm text-zinc-600">Arrive {option.arrives}</span>
              </button>
            ))}
          </div>
          <a href="https://transitous.org/sources/" target="_blank" className="text-xs text-zinc-500">Trip data: Transitous · © OpenStreetMap contributors</a>
        </section>

        {/* CALENDAR */}
        <section className="h-90 overflow-y-auto rounded-lg border border-zinc-300 bg-white p-5">
          <h2 className="mb-3 text-lg font-semibold">Upcoming</h2>
          <ul className="flex flex-col gap-3">
            {calendar.map((item) => (
              <li key={item.id} className="h-12 flex gap-3 items-center border-b border-zinc-100 pb-2 last:border-none">
                <div className="flex flex-col items-end gap-1 text-left">
                  <span className="w-36 shrink-0 text-sm font-medium text-zinc-500">
                    {item.startTime} - {item.endTime}  </span>
                  <span className="w-36 shrink-0 text-sm font-medium text-zinc-500"> 
                      {item.startDate === currDateChecks ? "Today" : item.startDate === tomorrowDateChecks ? "Tomorrow" : item.startDate}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-semibold">{item.title}</p>
                  <p className="text-xs text-zinc-500">{item.location}</p>
                </div>
                
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}