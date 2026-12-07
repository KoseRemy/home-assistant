const tabs = ["Dashboard", "Weather", "PTV", "Calendar", "Settings"];

const today = {
  name: "Remy",
  date: "Tuesday, 8 December 2026",
  rmitWeek: "Week 4",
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

const hourlyWeather = [
  { id: 1, time: "9am", icon: "☀️", temp: 18 },
  { id: 2, time: "11am", icon: "☀️", temp: 21 },
  { id: 3, time: "1pm", icon: "⛅", temp: 24 },
  { id: 4, time: "3pm", icon: "⛅", temp: 26 },
  { id: 5, time: "5pm", icon: "☁️", temp: 24 },
  { id: 6, time: "7pm", icon: "☁️", temp: 20 },
  { id: 7, time: "9pm", icon: "🌙", temp: 17 },
];

const emails = [
  { id: 1, from: "RMIT", subject: "Assignment reminder", snippet: "Your assignment is due Friday at 11:59pm..." },
  { id: 2, from: "JB Hi-Fi", subject: "Order shipped", snippet: "Good news, your order is on its way..." },
  { id: 3, from: "CSIT Society", subject: "End of year event", snippet: "Join us this Friday for our end of year..." },
  { id: 4, from: "GitHub", subject: "New sign-in to your account", snippet: "We noticed a new sign-in from Windows..." },
  { id: 5, from: "PTV", subject: "Planned works this weekend", snippet: "Buses replace trains between Broadmeadows..." },
];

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
  return (
    <div className="min-h-screen bg-zinc-100 p-6 font-sans text-zinc-900">
      <nav className="mb-6 flex gap-2 rounded-lg border border-zinc-300 bg-white p-2">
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
            {hourlyWeather.map((hour) => (
              <div key={hour.id} className="flex flex-col items-center text-sm">
                <span className="text-zinc-500">{hour.time}</span>
                <span className="text-xl">{hour.icon}</span>
                <span className="font-medium">{hour.temp}°</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-zinc-300 bg-white p-5">
          <h2 className="mb-3 text-lg font-semibold">Inbox</h2>
          <ul className="flex flex-col gap-3">
            {emails.map((email) => (
              <li key={email.id} className="border-b border-zinc-100 pb-2 last:border-none">
                <p className="text-sm font-semibold">{email.from}</p>
                <p className="text-sm">{email.subject}</p>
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

        <section className="rounded-lg border border-zinc-300 bg-white p-5">
          <h2 className="mb-3 text-lg font-semibold">Upcoming</h2>
          <ul className="flex flex-col gap-3">
            {timetable.map((item) => (
              <li key={item.id} className="flex gap-3">
                <span className="w-16 shrink-0 text-sm font-medium text-zinc-500">{item.time}</span>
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