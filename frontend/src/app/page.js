"use client";
import { useState, useEffect } from "react";
const tabs = ["Dashboard", "Weather", "PTV", "Calendar", "Settings"];
const currDate = new Date();
const currDateChecks = currDate.toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short" })
const tomorrow = new Date(currDate);
tomorrow.setDate(tomorrow.getDate() + 1);
const tomorrowDateChecks = tomorrow.toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short" });
const USERNAME = "Remy";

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

const weatherToday = {
  icon: "⛅",
  summary: "Partly cloudy",
  high: 26,
  low: 13,
  rainChance: 10,
  uv: 10,
};

const outfit = "T-shirt and shorts. Bring sunscreen, UV is very high this afternoon.";

const ptvOptions = [
  { id: 1, place: "RMIT", departs: "8:12am", arrives: "9:05am" },
  { id: 2, place: "Melbourne Central", departs: "8:32am", arrives: "9:20am" },
  { id: 3, place: "Gym", departs: "5:40pm", arrives: "5:55pm" },
  { id: 4, place: "Southern Cross", departs: "6:02pm", arrives: "6:50pm" },
];

const timetable = [
  { id: 1, time: "10:00am", title: "COSC2299 Lecture", location: "Building 80" },
  { id: 2, time: "1:30pm", title: "Tutorial", location: "Building 14" },
  { id: 3, time: "4:00pm", title: "CSIT meeting", location: "Online" },
  { id: 4, time: "6:00pm", title: "Gym", location: "Craigieburn" },
];

export default function Home() {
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
    }
  );
  const [emails, setEmails] = useState([]);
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

  async function fetchEmail() {
    const response = await fetch("http://localhost:8000/api/emails")
    const data = await response.json();
    setEmails(data);
  }

  async function fetchWeather() {
    const response = await fetch("http://localhost:8000/api/weather")
    const data = await response.json();
    setWeather(data);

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
        weatherHourly : data.hourly.temperature_2m.slice(i*24, (i+1)*24)
      }
      currWeather.day = i;
      weatherCollection.push(currWeather);
    }
    setWeatherByDay(weatherCollection);
    setTodayWeather(weatherCollection[currentWeatherDay]);
  }

  useEffect(() => {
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

      <main className="grid grid-cols-3 gap-6">
        <section className="col-span-2 flex flex-col justify-center gap-6 rounded-lg border border-zinc-300 bg-white p-8">
          <div className="flex gap-6">
            <div className="flex items-center gap-4">
              <span className="text-5xl">{weatherToday.icon}</span>
              <div>
                <p className="text-lg font-semibold">{weatherToday.summary}</p>
                <p className="text-sm text-zinc-600">
                  {weatherToday.high}° / {weatherToday.low}° · Rain {weatherToday.rainChance}% · UV {weatherToday.uv}
                </p>
              </div>
            </div>

            <div className="flex-1 rounded-md bg-zinc-50 p-3">
              <p className="text-sm font-semibold">Aito outfit recommendation</p>
              <p className="text-sm text-zinc-600">{outfit}</p>
            </div>
          </div>

          <div className="flex justify-between rounded-md border border-zinc-200 px-6 py-4">
            {todayWeather.weatherHourly.map((temp, hour) => (
              <div key={hour} className="flex flex-col items-center text-sm">
                <span className="text-zinc-500">{hour}:00</span>
                <span className="font-medium">{temp}°</span>
              </div>
            ))}
          </div>
        </section>

        <section className="h-110 min-w-0 overflow-y-auto rounded-lg border border-zinc-300 bg-white p-5">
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

        <section className="col-span-2 rounded-lg border border-zinc-300 bg-white p-5">
          <h2 className="text-lg font-semibold">PTV</h2>
          <p className="mb-4 text-sm text-zinc-600">Where to?</p>
          <div className="grid grid-cols-4 gap-4">
            {ptvOptions.map((option) => (
              <button
                key={option.id}
                className="flex flex-col items-start rounded-md border border-zinc-300 p-4 text-left hover:bg-zinc-50"
              >
                <span className="font-semibold">{option.place}</span>
                <span className="text-sm text-zinc-600">Leave {option.departs}</span>
                <span className="text-sm text-zinc-600">Arrive {option.arrives}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="overflow-y-auto h-70 rounded-lg border border-zinc-300 bg-white p-5">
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