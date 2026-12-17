"use client";
import { useState, useEffect, useRef  } from "react";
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
const tabs = ["Dashboard", "Weather", "Calendar"];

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
  { id: 1, place: "Melbourne Central",       code: "melbourne-central", img : "/img/melcen.avif"},
  { id: 2, place: "Flinders Street Station", code: "flinders-street" , img : "/img/flinders.avif"},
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
  async function getResultTravelOptions(location_code) {
    const response = await fetch(`http://localhost:8000/api/travelTo/${location_code}`)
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
        if (legRaw.mode ==="WALK" && j == travelOptionRaw.legs.length-1) continue; // Removes the last walking after arrival to station.
        let legs = {
          mode        : legRaw.mode,
          displayName : legRaw.displayName,
          headSign    : legRaw.headsign,
          startTime   : legRaw.startTime,
          endTime     : legRaw.endTime,
          from        : legRaw.from.name,
          trackFrom   : legRaw.from.track,
          to          : legRaw.to.name,
          routeShortName : legRaw.routeShortName,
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

  // TRAVEL OPTIONS
  const [travelStep, setTravelStep] = useState(1);
  const [selectedOption, setSelectedOption] = useState(null);
  const [selectedDestination, setSelectedDestination] = useState(null)
  async function selectDestination(option){
    setTravelStep(2);
    setSelectedDestination(option);
    getResultTravelOptions(option.code)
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

  const [now, setNow] = useState(0);
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer); // stops the timer when the page closes
  }, []);
  
  const LEAVE_EARLY_MINS = 4;
  function getLeaveIn(startTime){
    const leaveTime = new Date(startTime).getTime() - LEAVE_EARLY_MINS * 60000;
    const msLeft = leaveTime - now;

    if(msLeft <= 0) return "Now";
    const mins = Math.floor(msLeft / 60000);
    const secs = Math.floor((msLeft % 60000) / 1000);
    let result = `${mins}:${String(secs).padStart(2, "0")}`;
    return result
  }

  const ALARM_SECONDS = 30; // how long it rings
  const alarmRef = useRef(null);
  const [hasRung, setHasRung] = useState(false);

  function stopAlarm() {
    if (alarmRef.current) {
      alarmRef.current.pause();
      alarmRef.current.currentTime = 0;
    }
  }

  useEffect(() => {
    if (travelStep !== 3) stopAlarm();
  }, [travelStep])

  useEffect(() => {
    if (travelStep !== 3 || !selectedOption || hasRung) return;

    const leaveTime = new Date(selectedOption.startTime).getTime() - LEAVE_EARLY_MINS * 60000;
    if (now >= leaveTime) {
      alarmRef.current = new Audio("/sounds/alarm.mp3");
      alarmRef.current.loop = true;
      alarmRef.current.play();
      setHasRung(true);
      setTimeout(stopAlarm, ALARM_SECONDS * 1000); // stop after X seconds
    }
  }, [now]);

  // BACKGROUND
  const BG_CHANGE_SECONDS = 300; // how often it changes
  const [backgrounds, setBackgrounds] = useState([]);
  const [bgIndex, setBgIndex] = useState(0);

  // Get 10 random NASA images from the backend
  async function fetchBackgrounds() {
    const response = await fetch("http://localhost:8000/api/background");
    const images = await response.json();
    setBackgrounds(images);
  }

  // Move to the next image every X seconds
  useEffect(() => {
    if (backgrounds.length === 0) return;

    const timer = setInterval(() => {
      setBgIndex((prev) => {
        const next = prev + 1;
        if (next >= backgrounds.length) return 0; // back to the first image
        return next;
      });
    }, BG_CHANGE_SECONDS * 1000);
    return () => clearInterval(timer);
  }, [backgrounds]);

  useEffect(() => {
    setCurrentHour(new Date().getHours());
    fetchWeather();
    fetchEmail();
    fetchCalendar();
    fetchBackgrounds();
  }, []);


  return (
    <div 
      className="min-h-screen bg-zinc-100 bg-cover bg-center bg-fixed p-6 font-sans text-zinc-900"
      style={{ backgroundImage: backgrounds.length > 0 ? `url('${backgrounds[bgIndex]}')` : "none" }}
    >
      <nav className="mb-4 flex gap-5 rounded-lg border border-zinc-300 bg-white p-1">
        {tabs.map((tab) => (
          <span
            key={tab}
            className="rounded-md px-4 py-2 text-sm font-medium hover:bg-zinc-100"
          >
            {tab}
          </span>
        ))}
      </nav>

     <header className="mb-6 flex w-fit items-baseline gap-6 rounded-lg bg-white/70 px-5 py-0">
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
        <section className="h-90 min-w-0 overflow-y-auto rounded-lg border border-zinc-300 bg-white p-5 ">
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
        <section className="col-span-2 flex flex-col rounded-lg border border-zinc-300 bg-white px-5 pt-5 pb-2 h-89 relative">
          {travelStep !== 1 && selectedDestination?.img && (
            <img
              src={selectedDestination.img}
              alt=""
              className="pointer-events-none absolute inset-0 h-full w-full rounded-lg object-cover opacity-30"
              style={{
                maskImage: "linear-gradient(to right, transparent 30%, black)",
                WebkitMaskImage: "linear-gradient(to right, transparent 40%, black)",
              }}
            />
          )}

          
          <h2 className="text-2xl font-semibold">PTV</h2>
          {travelStep === 1 && (
          <>
            <p className="mb-4 text-sm text-zinc-600">Where to?</p>
            <div className="grid grid-cols-4 gap-4">
              {ptvOptions.map((option) => (
              <button
                key={option.id}
                onClick={() => selectDestination(option)}
                className="relative overflow-hidden h-30 flex flex-col items-start rounded-md border border-zinc-300 p-4 text-left hover:bg-zinc-50 cursor-pointer"
              >
              {option.img && (
                <img src={option.img} alt=""
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30"
                  style={{
                    maskImage: "linear-gradient(to right, transparent 50%, black)",
                    WebkitMaskImage: "linear-gradient(to right, transparent 50%, black)",
                  }}
                />
              )}
                <span className="relative font-semibold">{option.place}</span>
                <span className="relative text-sm text-zinc-600">Leave {option.code}</span>
                <span className="relative text-sm text-zinc-600">Arrive {option.arrives}</span>
              </button>
              ))}
            </div>
          </>
          )}

          {travelStep === 2 && (
          <>
          <div className="mb-2 flex items-center">
            <p className="text-sm text-zinc-600">Select Travel Options</p>
            <button onClick={() => setTravelStep(1)} className="relative z-10 ml-auto h-8 rounded-md border border-zinc-300 bg-white px-4 text-sm hover:bg-zinc-50">Back</button>
          </div>

            <div className="relative z-10 grid min-h-0 flex-1 grid-cols-4 gap-3 overflow-y-auto">
              {travelOptions.map((option) => (
                <button
                  key={option.id}
                  onClick={() => { setTravelStep(3); setSelectedOption(option); setHasRung(false); }}
                  className="flex flex-col items-start rounded-md border border-zinc-300 bg-white p-3 text-left hover:bg-zinc-50"
                >
                  <span className="text-base font-semibold">
                    {new Date(option.startTime).toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit" })}
                    {" → "}
                    {new Date(option.endTime).toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit" })}
                  </span>
                  <span className="text-sm text-zinc-600">{Math.round(option.duration / 60)} mins</span>
                  <span className="text-sm text-zinc-600">
                    {option.legs.map((leg, index) => (
                      <span key={index}>
                        {index > 0 && " > "}
                        {leg.mode === "WALK" && <><img src="img/walk.png" alt="Walk" className="inline h-4 w-4" /></>}
                        {leg.mode === "BUS" && <><img src="/img/bus.png" alt="Bus" className="inline h-4 w-4" /> <span className="font-semibold">{leg.routeShortName}</span> </>}
                        {leg.mode === "SUBWAY" && <><img src="img/train.png" alt="Walk" className="inline h-4 w-4" /> <span className="font-semibold">{leg.headSign.split(" via ")[0]}</span></>}
                      </span>
                    ))}
                  </span>
                </button>
              ))}
            </div>
          </>
          )}

          {travelStep === 3 && selectedOption && (
          <>
            <div className="mb-2 flex items-center gap-4">
              <p className="font-semibold ml-5 text-xl">
                {new Date(selectedOption.startTime).toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit" })}
                {" → "}
                {new Date(selectedOption.endTime).toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit" })}
                {" ( "}
                {Math.round(selectedOption.duration / 60)} mins
                {" ) "}
              </p>
              <button onClick={() => setTravelStep(2)}className="bg-white z-10 w-35 mb-5 h-10 ml-auto text-lg rounded-md border border-zinc-300 px-3 py-1 hover:bg-zinc-50">Back</button>
            </div>

            <div className="flex">
              <ul className="flex flex-col gap-2 py-1 px-6 h-60 overflow-y-auto w-[50%]">
                {selectedOption.legs.map((leg, index) => (
                  <li key={index} className="flex gap-4 border-b border-zinc-100 pb-3 last:border-none">
                    <span className="w-20 shrink-0 text-sm font-medium text-zinc-500">
                      {new Date(leg.startTime).toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit" })}
                    </span>

                    <div className="flex flex-col">
                      <p className="text-sm font-semibold">
                        {leg.mode === "WALK"   && <><img src="/img/walk.png"  alt="Walk"  className="inline h-4 w-4" /> Walk {Math.round((new Date(leg.endTime) - new Date(leg.startTime)) / 60000)} mins</>}
                        {leg.mode === "BUS"    && <><img src="/img/bus.png"   alt="Bus"   className="inline h-4 w-4" /> <span className="font-bold text-lg">{leg.routeShortName}</span></>}
                        {leg.mode === "SUBWAY" && <><img src="/img/train.png" alt="Train" className="inline h-4 w-4" /> To {leg.headSign.split(" via ")[0]}</>}
                      </p>
                      <p className="text-xs text-zinc-500">
                        Arrive {new Date(leg.endTime).toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit" })}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              {/* TIMER */}
              <div className="relative z-10 ml-auto mr-36 flex h-40 w-84 flex-col items-center justify-center rounded-lg border border-zinc-300 bg-white py-4 px-20">
                <p className="text-sm font-semibold uppercase text-zinc-500">Leave in</p>
                <p className="text-6xl font-bold">{getLeaveIn(selectedOption.startTime)}</p>
                <p className="pt-2">( Leave early time {LEAVE_EARLY_MINS}m )</p>
              </div>
            </div>
          </>
          )}



          <a href="https://transitous.org/sources/" target="_blank" className="mt-auto text-xs text-zinc-500">Trip data: Transitous · © OpenStreetMap contributors</a>
        </section>

        {/* CALENDAR */}
        <section className="h-89 overflow-y-auto rounded-lg border border-zinc-300 bg-white p-5">
          <h2 className="mb-3 text-lg font-semibold">Upcoming</h2>
          <div className="flex">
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
          </div>
        </section>
      </main>
    </div>
  );
}