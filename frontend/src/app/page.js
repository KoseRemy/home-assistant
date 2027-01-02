"use client";
import { useState, useEffect, useRef  } from "react";
const currDate           = new Date();
const currDateChecks     = currDate.toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short" })
const tomorrow           = new Date(currDate); tomorrow.setDate(tomorrow.getDate() + 1);
const tomorrowDateChecks = tomorrow.toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short" });
const BG_DARKNESS = 0.3;

// DETERMINES LIST OF HOURS TO DISPLAY IN CURRENT DAY FORECAST IN 24HR TIME.
const weatherHourIndex = [
  4,5,6,8,10,12,
  13,14,15,16,17,18,19,20,21,22,23,0,1,2,3
];
const USERNAME = "Remy";
const tabs = ["Dashboard", "Server", "Live"];

// DESIGN: shared style for every dark card
const card = "rounded-sm border border-white/10 bg-[#141110]/90 backdrop-blur";

const today = {
  name: USERNAME,
  date: currDate.toLocaleDateString("en-AU", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }),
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

const ptvOptions = [
  { id: 1, place: "Melbourne Central",       code: "melbourne-central", img : "/dashboard/img/melcen.avif"},
  { id: 2, place: "Flinders Street Station", code: "flinders-street" , img : "/dashboard/img/flinders.avif"},
  { id: 3, place: "South Yarra Station",     code: "south-yarra" , img : "/dashboard/img/SY.avif"},
];

export default function Home() {
  const [todayDate, setTodayDate] = useState("");
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTodayDate(new Date().toLocaleDateString("en-AU", {
      weekday: "long", day: "numeric", month: "long", year: "numeric",
    }));
  }, []);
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
  const [weatherView, setWeatherView] = useState("today")
  const [activeTab, setActiveTab] = useState("Dashboard");







  const [calendar, setCalendar] = useState([]);
  async function fetchCalendar() {
    const response = await fetch(`/api/calendar`)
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

  const [travelOptions, sssssssssssssssssssssssssssssssssssssssssssssssssssssss] = useState([]);
  async function getResultTravelOptions(location_code) {
    const response = await fetch(`/api/travelTo/${location_code}`)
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
    const response = await fetch(`/api/emails`)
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

  const [suggestion, setSuggestion] = useState("...")
  async function fetchSuggestion() {
    const response = await fetch(`/api/outfit`)
    const data = await response.json();
    setSuggestion(data.outfit);
  }

  async function fetchWeather() {
    const response = await fetch(`/api/weather`)
    const data = await response.json();
    setWeather(data);
    setCurrentWeather(data.current);

    const WEATHER_DAYS_AMOUNT = 7;
    let weatherCollection = [];
    for (let i = 0 ; i < WEATHER_DAYS_AMOUNT ; i++) {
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
    // eslint-disable-next-line react-hooks/set-state-in-effect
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

  // Timer -----------
  const ALARM_SECONDS = 30; // how long it rings
  const alarmRef = useRef(null);
  const [hasRung, setHasRung] = useState(false);

  function stopAlarm() {
    if (alarmRef.current) {
      alarmRef.current.pause();
      alarmRef.current.currentTime = 0;
    }
  }

  const [rmitWeek, setRmitWeek] = useState("");
  async function fetchRmitWeek() {
    const response = await fetch(`/api/rmit-week`)
    const data = await response.json();
    setRmitWeek(data.week);
  }

  useEffect(() => {
    if (travelStep !== 3) stopAlarm();
  }, [travelStep])

  useEffect(() => {
    if (travelStep !== 3 || !selectedOption || hasRung) return;

    const leaveTime = new Date(selectedOption.startTime).getTime() - LEAVE_EARLY_MINS * 60000;
    if (now >= leaveTime) {
      alarmRef.current = new Audio("/dashboard/sounds/alarm.mp3");
      alarmRef.current.loop = true;
      alarmRef.current.play();
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setHasRung(true);
      setTimeout(stopAlarm, ALARM_SECONDS * 1000); // stop after X seconds
    }
  }, [now]);

  // BACKGROUND ----------------
  const BG_CHANGE_SECONDS = 5000; // how often it changes
  const [backgrounds, setBackgrounds] = useState([]);
  const [bgIndex, setBgIndex] = useState(0);

  // BACKGROUND : Fetch BG Images
  async function fetchBackgrounds() {
    const response = await fetch(`/api/background`);
    const images = await response.json();
    setBackgrounds(images);
  }

  // BACKGROUND : Updates Image by interval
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

  // Initial Load up ----------------------------------------
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCurrentHour(new Date().getHours());
    fetchEmail();
    fetchCalendar();
    fetchBackgrounds();
    fetchWeather();
    fetchSuggestion();
    fetchRmitWeek();

    const WEATHER_REFRESH_RATE_MINS = 30;
    const EMAIL_REFRESH_RATE_MINS = 2;
    const CALENDAR_REFRESH_RATE_MINS = 120;

    const weatherRefresh = setInterval(() => {
        fetchWeather(); 
        fetchSuggestion();
        setCurrentHour(new Date().getHours());
        fetchRmitWeek();
    }, WEATHER_REFRESH_RATE_MINS * 60 * 1000);

    const emailRefresh = setInterval(() => {
      fetchEmail();
    },EMAIL_REFRESH_RATE_MINS * 60 * 1000);

    const calendarRefresh = setInterval(() => {
      fetchCalendar();
    },CALENDAR_REFRESH_RATE_MINS * 60 * 1000);

    return () => {
      clearInterval(weatherRefresh);
      clearInterval(emailRefresh);
      clearInterval(calendarRefresh);
    };
  }, []);

  function formatTime(isoString) {
    if (!isoString) return "";
    return new Date(isoString).toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit" });
  }

  function getDaylight(sunrise, sunset) {
    if (!sunrise || !sunset) return "";
    const ms = new Date(sunset) - new Date(sunrise);
    const hours = Math.floor(ms / 3600000);
    const mins = Math.round((ms % 3600000) / 60000);
    return `${hours}h ${mins}m`;
  }

  const [videoId, setVideoId] = useState(null);
  async function fetchLive() {
    const response = await fetch(`/api/live`);
    const data = await response.json();
    setVideoId(data.videoId);
  }

  // Status Indicator : Docker Services
  const [dockerStatus, setDockerStatus] = useState(false);
  const dockerStatusColor = dockerStatus ? "bg-green-500" : "bg-red-500";
  async function fetchDockerConnectivity() {
    try{
      const response = await fetch(`/api/connectivity`);
      setDockerStatus(response.ok)
    } catch {
      setDockerStatus(false)
    }
  }
 
  // Status Indicator : Server
  const [serverStatus, setServerStatus] = useState(false);
  const serverStatusColor = serverStatus ? "bg-green-500" : "bg-red-500";
  async function fetchServerStatus() {
    try{
      fetch(`SERVER_IP` + `:` + `COCKPIT_PORT`)
      setServerStatus(true)
    }catch{
      setServerStatus(false)
    }
  }

  const STATUS_INDICATOR_REFRESH_TIMER = 3000; // 3 seconds
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => {
    fetchDockerConnectivity()
    fetchServerStatus()
    const timer = setInterval(() => fetchDockerConnectivity(), STATUS_INDICATOR_REFRESH_TIMER);
    return () => clearInterval(timer);
  }, []);





  return (
    
    <div
      className="h-screen bg-[#0b0908] bg-cover bg-center bg-fixed font-sans text-zinc-100"
      style={{ backgroundImage: backgrounds.length > 0 ? `url('${backgrounds[bgIndex]}')` : "none" }}
    >
      <div className="flex h-screen flex-col gap-4 overflow-hidden p-4" style={{ backgroundColor: `rgba(0, 0, 0, ${BG_DARKNESS})` }}>

      {/* HEADER */}
      <div className="flex shrink-0 items-center gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">Hello {today.name}</h1>
        <p className="text-sm text-zinc-100">{todayDate}</p>
        <span className="rounded-full bg-orange-950/70 px-3 py-1 text-sm font-medium text-orange-400">
          {rmitWeek}
        </span>

        <nav className="ml-auto flex items-center gap-1 rounded-sm border border-white/10 bg-[#141110]/90 p-1 backdrop-blur">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={ () => {
                  setActiveTab(tab)
                  if (tab === "Live"){fetchLive()}
                  }
                }
              className={
                activeTab === tab
                  ? "rounded-sm bg-white/10 px-4 py-1.5 text-sm font-medium text-zinc-100 cursor-pointer"
                  : "rounded-sm px-4 py-1.5 text-sm font-medium text-zinc-400 hover:text-zinc-100 cursor-pointer"}>
              
              {
              <div className="flex flex-row">
                {tab === "Server" && (
                  <div className="flex flex-col justify-center">
                    <span className={`mr-2 mb-0.5 inline-block h-[25%] w-3 rounded-sm ${dockerStatusColor}`}></span>
                    <span className={`mr-2 inline-block h-[25%] w-3 rounded-sm ${serverStatusColor}`}></span>
                  </div>
                )}
                {tab}
              </div>
              }

            </button>
          ))}
        </nav>
      </div>

    {activeTab === "Dashboard" && (
      <main className="grid min-h-0 flex-1 grid-cols-3 grid-rows-2 gap-3">

        {/* WEATHER */}
        <section className={`${card} col-span-2 flex min-h-0 flex-col gap-3 p-4`}>
          <div className="flex gap-4">
            <div className="flex flex-1 flex-row justify-around gap-4">

              {/* WEATHER RIGHT NOW */}
              <div className="flex flex-col items-center">
                <p className="pb-1 text-xs font-medium uppercase tracking-wider text-zinc-500">Now</p>
                <span className="text-5xl">{weatherCodes[currentWeather.weather_code]?.icon}</span>
                <p className="mt-1 text-sm text-zinc-300">{weatherCodes[currentWeather.weather_code]?.label}</p>
                <p className="text-2xl font-semibold">{currentWeather.temperature_2m}°</p>
              </div>

              {/* WEATHER SUMMARY OF THE DAY */}
              <div className="flex flex-col items-center">
                <p className="pb-1 text-xs font-medium uppercase tracking-wider text-zinc-500">Day summary</p>
                <span className="text-5xl">{weatherCodes[todayWeather.weatherIcon]?.icon}</span>
                <p className="mt-1 text-sm text-zinc-300">{weatherCodes[todayWeather.weatherIcon]?.label}</p>
                <p className="text-2xl font-semibold">
                  {todayWeather.tempHigh}° <span className="text-zinc-500">/ {todayWeather.tempLow}°</span>
                </p>
                <p className="text-xs text-zinc-500">Rain {todayWeather.rainChance}% · UV {todayWeather.uvIndex}</p>
              </div>

              {/* SUN */}
              <div className="flex flex-col gap-1">
                <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">Today&apos;s Sunlight</p>
                <div>
                  <p className="text-xs text-zinc-500 py-0.5">🌅Sunrise at {formatTime(todayWeather.sunriseTime)} </p>
                  <p className="text-xs text-zinc-500 py-0.5">🌇Sunset at {formatTime(todayWeather.sunsetTime)}</p>
                  <p className="text-xs text-zinc-500 py-0.5">🌇{getDaylight(todayWeather.sunriseTime, todayWeather.sunsetTime)} of daylight</p>
                </div>
                <div>
                  <button 
                    className="text-sm rounded-sm border border-white/10 bg-white/3 w-30 py-3 mt-2"
                    onClick={() => setWeatherView(weatherView === "today" ? "week" : "today")}
                    >
                    {weatherView==="today" ? "view weekly " : weatherView==="week" ? "view today" : null}
                  </button>
                </div>
              </div>

            </div>

            {/* OUTFIT */}
            <div className="w-1/4 rounded-xl border border-white/10 bg-white/5 p-3">
              <p className="flex items-center gap-2 text-sm font-medium">
                <span className="h-2 w-2 shrink-0 rounded-full bg-orange-500"></span>
                Muve suggestion
              </p>
              <p className="mt-2 text-sm text-zinc-400">{suggestion}</p>
            </div>
          </div>

          {/* HOURLY STRIP (current hour highlighted in orange) */}
          {weatherView === "today" && (
              <div className="mt-auto flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2">
              {todayWeather.weatherSelections.map((temp, hour) => (
                <div
                  key={hour}
                  className={
                    weatherHourIndex[hour] === currentHour
                      ? "flex flex-col items-center rounded-lg bg-orange-500/15 px-3 py-1 text-xs text-orange-400"
                      : "flex flex-col items-center px-2 py-1 text-xs"
                  }
                >
                  <span className="text-zinc-500">
                    {weatherHourIndex[hour] <= 12 ?
                    <p>{weatherHourIndex[hour]   }AM </p> :
                    <p>{weatherHourIndex[hour]-12}PM </p>
                    }
                  </span>
                  <span className="mt-1 text-xl">{weatherCodes[todayWeather.weatherIconSelections[hour]]?.icon}</span>
                  <span className="text-base font-small">{temp}°</span>
                </div>
              ))}
            </div>
          )}

          {/* DAY BY DAY */}
          {weatherView === "week" && weatherByDay && (
            <div className="mt-auto flex justify-around rounded-xl border border-white/5 gap-1 bg-white/[0.03] py-2">
              {weatherByDay.map((day) => (
                <div key={day.day} className="flex flex-col items-center py-1 text-xs">
                  <span className="text-zinc-500">
                    {new Date(day.sunriseTime).toLocaleDateString("en-AU", { weekday: "short" })}
                  </span>
                  <span className="mt-1 text-2xl">{weatherCodes[day.weatherIcon]?.icon}</span>
                  <span className="whitespace-nowrap text-xs font-medium">
                    {day.tempHigh}°<span className="text-zinc-500"> - {day.tempLow}°</span>
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* EMAILS */}
        <section className={`${card} min-h-0 min-w-0 overflow-y-auto p-4`}>
          <div className="mb-2 flex items-baseline justify-between">
            <h2 className="text-lg font-semibold">Inbox</h2>
            <span className="text-sm text-zinc-500">{emails.length} latest</span>
          </div>
          <ul className="flex flex-col gap-1">
            {emails.map((email, index) => (
              <li key={index} className="rounded-lg px-2 py-1.5 hover:bg-white/5">
                <p className="truncate text-sm font-medium text-zinc-100">{email.From}</p>
                <p className="truncate text-sm text-zinc-300">{email.Subject}</p>
                <p className="truncate text-xs text-zinc-500">{email.snippet}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* PTV */}
        <section className={`${card} relative col-span-2 flex min-h-0 flex-col px-4 pt-4 pb-2`}>
          {travelStep !== 1 && selectedDestination?.img && (
            <img
              src={selectedDestination.img}
              alt=""
              className="pointer-events-none absolute inset-0 h-full w-full rounded-2xl object-cover opacity-40"
              style={{
                maskImage: "linear-gradient(to right, transparent 30%, black)",
                WebkitMaskImage: "linear-gradient(to right, transparent 40%, black)",
              }}
            />
          )}

          <h2 className="relative text-lg font-semibold">PTV</h2>

          {travelStep === 1 && (
          <>
            <p className="relative mb-3 text-sm text-zinc-500">Where to?</p>
            <div className="grid grid-cols-4 gap-3">
              {ptvOptions.map((option) => (
              <button
                key={option.id}
                onClick={() => selectDestination(option)}
                className="relative flex h-24 cursor-pointer flex-col items-start overflow-hidden rounded-xl border border-white/10 bg-white/5 p-3 text-left hover:border-orange-500/50 hover:bg-white/10"
              >
              {option.img && (
                <img src={option.img} alt=""
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-40"
                  style={{
                    maskImage: "linear-gradient(to right, transparent 50%, black)",
                    WebkitMaskImage: "linear-gradient(to right, transparent 50%, black)",
                  }}
                />
              )}
                <span className="relative font-medium">{option.place}</span>
                <span className="relative text-sm text-zinc-500">Leave {option.code}</span>
                <span className="relative text-sm text-zinc-500">Arrive {option.arrives}</span>
              </button>
              ))}
            </div>
          </>
          )}

          {travelStep === 2 && (
          <>
            <div className="relative mb-2 flex items-center">
              <p className="text-sm text-zinc-500">Select Travel Options</p>
              <button onClick={() => setTravelStep(1)} className="relative z-10 ml-auto h-8 cursor-pointer rounded-full border border-white/10 bg-white/5 px-4 text-sm text-zinc-200 hover:bg-white/10">Back</button>
            </div>

            <div className="relative z-10 grid min-h-0 flex-1 grid-cols-4 gap-2 overflow-y-auto">
              {travelOptions.map((option) => (
                <button
                  key={option.id}
                  onClick={() => { setTravelStep(3); setSelectedOption(option); setHasRung(false); }}
                  className="flex cursor-pointer flex-col items-start rounded-xl border border-white/10 bg-[#1a1614] p-2.5 text-left hover:border-orange-500/50"
                >
                  <span className="text-sm font-semibold">
                    {new Date(option.startTime).toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit" })}
                    {" → "}
                    {new Date(option.endTime).toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit" })}
                  </span>
                  <span className="text-xs text-orange-400">{Math.round(option.duration / 60)} mins</span>
                  <span className="text-xs text-zinc-400">
                    {option.legs.map((leg, index) => (
                      <span key={index}>
                        {index > 0 && " > "}
                        {leg.mode === "WALK" && <><img src="/dashboard/img/walk.png" alt="Walk" className="inline h-4 w-4 invert" /></>}
                        {leg.mode === "BUS" && <><img src="/dashboard/img/bus.png" alt="Bus" className="inline h-4 w-4" /> <span className="font-semibold text-zinc-200">{leg.routeShortName}</span> </>}
                        {leg.mode === "SUBWAY" && <><img src="/dashboard/img/train.png" alt="Train" className="inline h-4 w-4" /> <span className="font-semibold text-zinc-200">{leg.headSign.split(" via ")[0]}</span></>}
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
            <div className="relative mb-2 flex items-center gap-4">
              <p className="text-lg font-semibold">
                {new Date(selectedOption.startTime).toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit" })}
                {" → "}
                {new Date(selectedOption.endTime).toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit" })}
                <span className="ml-2 text-sm font-normal text-zinc-500">
                  {Math.round(selectedOption.duration / 60)} mins
                </span>
              </p>
              <button onClick={() => setTravelStep(2)} className="relative z-10 ml-auto h-8 cursor-pointer rounded-full border border-white/10 bg-white/5 px-4 text-sm text-zinc-200 hover:bg-white/10">Back</button>
            </div>

            <div className="relative flex min-h-0 flex-1 gap-4">
              <ul className="flex min-h-0 w-1/2 flex-col gap-2 overflow-y-auto py-1 pr-4">
                {selectedOption.legs.map((leg, index) => (
                  <li key={index} className="flex gap-4 border-b border-white/5 pb-2 last:border-none">
                    <span className="w-16 shrink-0 text-sm text-zinc-500">
                      {new Date(leg.startTime).toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit" })}
                    </span>

                    <div className="flex flex-col">
                      <p className="text-sm font-medium">
                        {leg.mode === "WALK"   && <><img src="/dashboard/img/walk.png"  alt="Walk"  className="inline h-4 w-4 invert" /> Walk {Math.round((new Date(leg.endTime) - new Date(leg.startTime)) / 60000)} mins</>}
                        {leg.mode === "BUS"    && <><img src="/dashboard/img/bus.png"   alt="Bus"   className="inline h-4 w-4" /> <span className="text-lg font-bold">{leg.routeShortName}</span></>}
                        {leg.mode === "SUBWAY" && <><img src="/dashboard/img/train.png" alt="Train" className="inline h-4 w-4" /> To {leg.headSign.split(" via ")[0]}</>}
                      </p>
                      <p className="text-xs text-zinc-500">
                        Arrive {new Date(leg.endTime).toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit" })}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              {/* TIMER ---------------------------------------------------------- */}
              <div className="relative z-10 mx-auto flex h-36 w-2/5 flex-col justify-center self-center rounded-2xl border border-white/10 bg-[#1a1614]/95 px-6 py-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-zinc-400">Leave in</p>
                  <span className="rounded-full bg-orange-500/15 px-3 py-0.5 text-sm text-orange-400">
                    {LEAVE_EARLY_MINS}m early
                  </span>
                </div>
                <p className="mt-2 text-5xl font-semibold tabular-nums">{getLeaveIn(selectedOption.startTime)}</p>
              </div>
            </div>
          </>
          )}

          <a href="https://transitous.org/sources/" target="_blank" className="relative mt-auto pt-1 text-xs text-zinc-600 hover:text-zinc-400">Trip data: Transitous · © OpenStreetMap contributors</a>
        </section>

        {/* CALENDAR */}
        <section className={`${card} min-h-0 overflow-y-auto p-4`}>
          <h2 className="mb-2 text-lg font-semibold">Upcoming</h2>
          <ul className="flex flex-col">
            {calendar.map((item) => (
              <li key={item.id} className="flex items-center gap-3 border-b border-white/5 py-2 last:border-none">
                <div className="flex w-28 shrink-0 flex-col">
                  <span
                    className={
                      item.startDate === currDateChecks
                        ? "text-sm font-medium text-orange-400"
                        : "text-sm font-medium text-zinc-300"
                    }
                  >
                    {item.startDate === currDateChecks ? "Today" : item.startDate === tomorrowDateChecks ? "Tomorrow" : item.startDate}
                  </span>
                  <span className="text-xs text-zinc-500">
                    {item.startTime} – {item.endTime}
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{item.title}</p>
                  <p className="truncate text-xs text-zinc-500">{item.location}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>
      )}


      {activeTab === "Server" && (
        <main className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto">
          <iframe 
            src={"http://192.168.1.50:82"}
            className={`${card} h-[440px] shrink-0`}
          ></iframe>
          <iframe 
            src={"http://192.168.1.50:8081/"}
            className={`${card} h-[920px] shrink-0`}
          ></iframe>
        </main>

      )}

      {activeTab === "Live" && (
        <main className="flex min-h-0 flex-1 gap-2">
          <iframe 
            src={`https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1`}
            allow="autoplay; fullscreen"
            allowFullScreen
            className="h-full w-full"
            referrerPolicy="strict-origin-when-cross-origin"
            ></iframe>

        </main>
      )}




      </div>
    </div>
  );
}