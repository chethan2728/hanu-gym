import { Fragment, useEffect, useRef, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "/api/dashboard";
const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const WEEK_CYCLE = 52;
const BODY_AREAS = ["push", "pull", "legs", "core", "mobility"];
const BODY_AREA_LABELS = {
  push: "Upper Push",
  pull: "Upper Pull",
  legs: "Legs",
  core: "Core",
  mobility: "Mobility"
};
const BODY_AREA_TAGS = {
  push: "Push",
  pull: "Pull",
  legs: "Legs",
  core: "Core",
  mobility: "Recovery"
};
const BODY_AREA_TUTORIALS = {
  push: {
    title: "How to Do a Push-Up",
    bodyArea: "push",
    tag: "Push",
    length: "2 min",
    url: "https://www.youtube.com/watch?v=gwPJw_p3h6g"
  },
  pull: {
    title: "Pull Ups For Beginners",
    bodyArea: "pull",
    tag: "Pull",
    length: "11 min",
    url: "https://www.youtube.com/watch?v=6GWT7GLXE3c"
  },
  legs: {
    title: "Bodyweight Leg Workout At Home",
    bodyArea: "legs",
    tag: "Legs",
    length: "13 min",
    url: "https://www.youtube.com/watch?v=7hsDx8JNRGY"
  },
  core: {
    title: "Beginner Core Workout At Home",
    bodyArea: "core",
    tag: "Core",
    length: "11 min",
    url: "https://www.youtube.com/watch?v=nOUZPfm0aLY"
  },
  mobility: {
    title: "Beginner Mobility Routine",
    bodyArea: "mobility",
    tag: "Recovery",
    length: "9 min",
    url: "https://www.youtube.com/watch?v=hhuEeVEeM7o"
  },
  dips: {
    title: "How to Do Tricep Dips",
    bodyArea: "push",
    tag: "Push",
    length: "3 min",
    url: "https://www.youtube.com/watch?v=45yRZrGw0I0"
  }
};
const BODY_AREA_WORKOUTS = {
  push: [
    { name: "Push Ups", detail: "3 sets x 15 reps", bodyArea: "push" },
    { name: "Chair Dips", detail: "3 sets x 12 reps", bodyArea: "push" }
  ],
  pull: [
    { name: "Pull Ups", detail: "4 sets x 6 reps", bodyArea: "pull" },
    { name: "Towel Rows", detail: "3 sets x 12 reps", bodyArea: "pull" }
  ],
  legs: [
    { name: "Bodyweight Squats", detail: "4 sets x 20 reps", bodyArea: "legs" },
    { name: "Reverse Lunges", detail: "3 sets x 12 reps each side", bodyArea: "legs" }
  ],
  core: [
    { name: "Plank Hold", detail: "3 rounds x 45 sec", bodyArea: "core" },
    { name: "Dead Bug", detail: "3 sets x 12 reps each side", bodyArea: "core" }
  ],
  mobility: [
    { name: "Mobility Flow", detail: "15 min hip and shoulder recovery", bodyArea: "mobility" },
    { name: "Deep Stretch", detail: "10 min cooldown and mobility work", bodyArea: "mobility" }
  ]
};

const weeklyWorkoutRows = [
  { name: "Push Ups", detail: "3 sets x 15 reps", bodyArea: "push", days: [true, false, true, false, true, false, false] },
  { name: "Chair Dips", detail: "3 sets x 12 reps", bodyArea: "push", days: [true, false, true, false, true, false, false] },
  { name: "Pull Ups", detail: "4 sets x 6 reps", bodyArea: "pull", days: [false, true, false, true, false, false, false] },
  { name: "Plank Hold", detail: "3 rounds x 45 sec", bodyArea: "core", days: [false, true, false, true, false, true, false] },
  { name: "Bodyweight Squats", detail: "4 sets x 20 reps", bodyArea: "legs", days: [false, false, true, false, true, false, false] },
  { name: "Mobility Flow", detail: "15 min hip and shoulder recovery", bodyArea: "mobility", days: [false, false, false, true, false, true, false] }
];

const initialDashboard = {
  hero: {
    eyebrow: null,
    title: null,
    description: null,
    status: null
  },
  workoutPlan: {
    title: "Weekly Workout Tracker",
    note: "Exercises stay on the left. Tick the box for each day when you complete that workout.",
    headers: {
      schedule: "Exercise",
      exercise: "Plan",
      target: "Week"
    },
    days: WEEK_DAYS,
    rows: weeklyWorkoutRows
  },
  streak: {
    title: null,
    summary: null,
    days: Array.from({ length: 31 }, () => null)
  },
  growth: {
    heading: null,
    subheading: null,
    bars: [null, null, null, null, null, null, null, null],
    history: {
      completedWeeks: 0,
      weeklyStreak: 0,
      totalCompletedDays: 0,
      totalCompletedTicks: 0,
      totalWeekSlots: 0,
      weeklyProgress: []
    }
  },
  videos: {
    heading: "YouTube Coaching Library",
    filters: ["All", "Push", "Pull", "Legs", "Core", "Recovery"],
    items: [
      BODY_AREA_TUTORIALS.push,
      BODY_AREA_TUTORIALS.pull,
      BODY_AREA_TUTORIALS.legs
    ]
  },
  reset: {
    heading: null,
    description: null,
    steps: [
      { name: null, duration: null },
      { name: null, duration: null },
      { name: null, duration: null },
      { name: null, duration: null }
    ]
  }
};

const tabs = [
  { id: "home", label: "Home" },
  { id: "growth", label: "Growth" },
  { id: "videos", label: "Videos" },
  { id: "reset", label: "Reset" }
];

function App() {
  const [dashboard, setDashboard] = useState(() => normalizeDashboard());
  const [activeTab, setActiveTab] = useState("home");
  const [saveMessage, setSaveMessage] = useState("Ready");
  const [isSaving, setIsSaving] = useState(false);
  const [activeFilter, setActiveFilter] = useState("All");
  const completedWeeksRef = useRef(0);
  const growthData = buildGrowthData(dashboard.workoutPlan, dashboard.growth.history);
  const recommendedWorkoutPlan = buildRecommendedWorkoutPlan(dashboard.workoutPlan, dashboard.growth.history);
  const recommendedVideos = buildRecommendedVideos(dashboard.videos, recommendedWorkoutPlan.focusOrder).filter(
    (item) => activeFilter === "All" || item.tag === activeFilter
  );

  useEffect(() => {
    let isMounted = true;

    async function loadDashboard() {
      try {
        const response = await fetch(API_URL);
        if (!response.ok) {
          throw new Error("Failed to load dashboard");
        }

        const payload = await response.json();
        if (isMounted) {
          const normalized = normalizeDashboard(payload.data);
          completedWeeksRef.current = normalized.growth.history.completedWeeks;
          setDashboard(normalized);
          setSaveMessage("Connected to API");
        }
      } catch (error) {
        if (isMounted) {
          setSaveMessage("API unavailable, using local draft");
        }
      }
    }

    loadDashboard();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const filters = dashboard.videos.filters.filter(Boolean);
    if (filters.length === 0) {
      setActiveFilter("All");
      return;
    }

    if (!filters.includes(activeFilter)) {
      setActiveFilter(filters[0]);
    }
  }, [dashboard.videos.filters, activeFilter]);

  useEffect(() => {
    if (!growthData.isWeekComplete) {
      return;
    }

    setDashboard((current) => {
      const currentGrowthData = buildGrowthData(current.workoutPlan, current.growth.history);
      if (!currentGrowthData.isWeekComplete) {
        return current;
      }

      return {
        ...current,
        growth: {
          ...current.growth,
          history: {
            completedWeeks: current.growth.history.completedWeeks + 1,
            weeklyStreak: current.growth.history.weeklyStreak + 1,
            totalCompletedDays: current.growth.history.totalCompletedDays + currentGrowthData.completedDaysThisWeek,
            totalCompletedTicks: current.growth.history.totalCompletedTicks + currentGrowthData.completedCount,
            totalWeekSlots: current.growth.history.totalWeekSlots + currentGrowthData.totalSlots,
            weeklyProgress: [...current.growth.history.weeklyProgress, currentGrowthData.completedCount].slice(-WEEK_CYCLE)
          }
        },
        workoutPlan: buildNextWeekWorkoutPlan(current.workoutPlan, current.growth.history)
      };
    });
    setSaveMessage("Week completed. Tracker reset for the next week.");
  }, [growthData.isWeekComplete]);

  useEffect(() => {
    if (dashboard.growth.history.completedWeeks <= completedWeeksRef.current) {
      return;
    }

    completedWeeksRef.current = dashboard.growth.history.completedWeeks;
    persistDashboard(dashboard);
  }, [dashboard]);

  function update(path, value) {
    setDashboard((current) => {
      const next = deepClone(current);
      let ref = next;

      for (let index = 0; index < path.length - 1; index += 1) {
        ref = ref[path[index]];
      }

      ref[path[path.length - 1]] = value;
      return next;
    });
  }

  function addWorkoutRow() {
    const nextArea = recommendedWorkoutPlan.focusOrder[0];
    setDashboard((current) => ({
      ...current,
      workoutPlan: {
        ...current.workoutPlan,
        rows: [
          ...current.workoutPlan.rows,
          { name: null, detail: null, bodyArea: nextArea, days: Array.from({ length: 7 }, () => false) }
        ]
      }
    }));
  }

  function resetHomePage() {
    setDashboard((current) => ({
      ...current,
      hero: deepClone(initialDashboard.hero),
      streak: deepClone(initialDashboard.streak),
      workoutPlan: createResetWorkoutPlan()
    }));
    setSaveMessage("Home page reset");
  }

  async function saveDashboard() {
    await persistDashboard(dashboard, true);
  }

  async function persistDashboard(snapshot, announce = false) {
    setIsSaving(true);
    if (announce) {
      setSaveMessage("Saving...");
    }

    try {
      const response = await fetch(API_URL, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(snapshot)
      });

      if (!response.ok) {
        throw new Error("Save failed");
      }

      const payload = await response.json();
      const normalized = normalizeDashboard(payload.data);
      completedWeeksRef.current = normalized.growth.history.completedWeeks;
      setDashboard(normalized);
      setSaveMessage(announce ? "Saved" : "Week archived and saved");
    } catch (error) {
      setSaveMessage(announce ? "Save failed" : "Week archived locally, save failed");
    } finally {
      setIsSaving(false);
    }
  }

  const filters = dashboard.videos.filters.filter(Boolean);
  const videos = dashboard.videos.items.filter((item) => activeFilter === "All" || item.tag === activeFilter);

  return (
    <div className="page">
      <div className="glow glow-left"></div>
      <div className="glow glow-right"></div>

      <div className="container">
        <header className="hero">
          <div className="hero-copy">
            <p className="eyebrow">{dashboard.hero.eyebrow || "HANU SYSTEM"}</p>
            <h1>{dashboard.hero.title || "Dark futuristic fitness dashboard"}</h1>
            <p className="hero-text">
              {dashboard.hero.description ||
                "This version always renders first, then loads editable data from the backend."}
            </p>
          </div>

          <div className="hero-actions">
            <div className="status-chip">{dashboard.hero.status || "No live sync"}</div>
            <button className="primary-button" onClick={saveDashboard} disabled={isSaving}>
              {isSaving ? "Saving..." : "Save"}
            </button>
          </div>
        </header>

        <section className="top-controls card">
          <div className="tabs">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                className={`tab${activeTab === tab.id ? " active" : ""}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="message">{saveMessage}</div>
        </section>

        {activeTab === "home" && (
          <section className="content-grid single-column">
            <article className="card tracker-card">
              <div className="section-head">
                <div>
                  <h2>{dashboard.workoutPlan.title || "Weekly Workout Tracker"}</h2>
                  <p className="tracker-note">
                    {dashboard.workoutPlan.note ||
                      "Exercises stay on the left. Tick the box for each day when you complete that workout."}
                  </p>
                </div>
                <div className="header-actions">
                  <button className="secondary-button" onClick={addWorkoutRow}>
                    Add Row
                  </button>
                  <button className="secondary-button danger-button" onClick={resetHomePage}>
                    Reset
                  </button>
                </div>
              </div>

              <div className="message">
                {`Next balanced focus: ${recommendedWorkoutPlan.primaryFocus}. This updates live from your workout distribution so the body stays balanced.`}
              </div>
              <div className="recommendation-strip">
                {recommendedWorkoutPlan.suggestions.map((item) => (
                  <div className="recommendation-card" key={item.name}>
                    <strong>{item.name}</strong>
                    <span>{item.detail}</span>
                    <small>{BODY_AREA_LABELS[item.bodyArea]}</small>
                  </div>
                ))}
              </div>

              <div className="planner-table">
                <div className="planner-header planner-cell planner-cell-label">
                  {dashboard.workoutPlan.headers.schedule || "Exercise"}
                </div>
                {dashboard.workoutPlan.days.map((day, index) => (
                  <div className="planner-header planner-cell planner-cell-day" key={`header-day-${index}`}>
                    {day || WEEK_DAYS[index]}
                  </div>
                ))}

                {dashboard.workoutPlan.rows.map((row, index) => (
                  <Fragment key={`row-${index}`}>
                    <div className="planner-cell planner-cell-label planner-row-label">
                      <input
                        value={row.name ?? ""}
                        onChange={(event) => update(["workoutPlan", "rows", index, "name"], toNullableText(event.target.value))}
                        placeholder="Exercise name"
                      />
                      <span>{`${row.detail || "Add reps or notes"}${row.bodyArea ? ` • ${BODY_AREA_LABELS[row.bodyArea]}` : ""}`}</span>
                    </div>
                    {dashboard.workoutPlan.days.map((day, dayIndex) => (
                      <label
                        className={`planner-cell planner-check${row.days?.[dayIndex] ? " is-done" : ""}`}
                        key={`row-${index}-day-${dayIndex}`}
                        aria-label={`${row.name || "Exercise"} ${day || WEEK_DAYS[dayIndex]}`}
                      >
                        <input
                          type="checkbox"
                          checked={Boolean(row.days?.[dayIndex])}
                          onChange={(event) =>
                            update(["workoutPlan", "rows", index, "days", dayIndex], event.target.checked)
                          }
                        />
                      </label>
                    ))}
                  </Fragment>
                ))}
              </div>
            </article>

            <article className="card">
              <div className="section-head">
                <h2>Streak Tracker</h2>
              </div>
              <div className="message">
                {growthData.streakCount > 0
                  ? `${growthData.streakCount} day streak active. A day counts as complete when it has 4 or more ticks.`
                  : "No streak yet. Complete any day with 4 or more ticks to start the streak."}
              </div>
              <div className="streak-grid">
                {growthData.dayStats.map((day) => (
                  <button key={day.label} className={`day${day.completed ? " on" : ""}`} disabled>
                    {day.label}
                  </button>
                ))}
              </div>
            </article>
          </section>
        )}

        {activeTab === "growth" && (
          <section className="growth-shell">
            <article className="card growth-main-card">
              <div className="growth-titlebar">
                <div>
                  <p className="eyebrow">{dashboard.growth.heading || "Ultimate Activity & Task"}</p>
                  <h2>{dashboard.growth.subheading || "Management System"}</h2>
                </div>
                <button className="primary-button" onClick={saveDashboard} disabled={isSaving}>
                  {isSaving ? "Saving..." : "Add/Update"}
                </button>
              </div>

              <div className="growth-summary-grid">
                {growthData.summaryCards.map((card) => (
                  <div className={`growth-summary-card tone-${card.tone}`} key={card.label}>
                    <span>{card.label}</span>
                    <strong>{card.value}</strong>
                    <small>{card.meta || ""}</small>
                  </div>
                ))}
              </div>

              <div className="growth-chart-grid">
                <div className="growth-mini-card">
                  <span className="growth-card-title">Training Completion %</span>
                  <div
                    className="growth-donut"
                    style={{ "--donut": `${growthData.totalTickCompletionPercent}%` }}
                  >
                    <div>{growthData.totalTickCompletionPercent}%</div>
                  </div>
                </div>

                <div className="growth-mini-card">
                  <span className="growth-card-title">Training Progress Graph</span>
                  <LineGraph points={growthData.progressGraph} />
                </div>

                <div className="growth-mini-card">
                  <span className="growth-card-title"># Task by Status</span>
                  <div className="growth-status-list">
                    {growthData.statusData.map((item) => (
                      <div className="growth-status-row" key={item.label}>
                        <span>{item.label}</span>
                        <div className="growth-status-track">
                          <div
                            className={`growth-status-fill tone-${item.tone}`}
                            style={{ width: `${growthData.maxStatusValue === 0 ? 0 : (item.value / growthData.maxStatusValue) * 100}%` }}
                          />
                        </div>
                        <strong>{item.value}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="growth-filter-row">
                <div className="growth-filter-chip">Exercises: {growthData.exerciseCount}</div>
                <div className="growth-filter-chip">Completed Days: {growthData.totalCompletedDaysAllTime}</div>
                <div className="growth-filter-chip">Completed Weeks: {growthData.completedWeeksAllTime}</div>
                <div className="growth-filter-chip active">Week {growthData.currentWeekNumber} / 52</div>
              </div>

              <div className="growth-table-wrap">
                <table className="growth-table">
                  <thead>
                    <tr>
                      <th>S. No.</th>
                      <th>Due Date</th>
                      <th>Task Name</th>
                      <th>Priority</th>
                      <th>Status</th>
                      <th>Deferred Date</th>
                      <th>Remarks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {growthData.taskRows.map((task) => (
                      <tr key={task.index}>
                        <td>{task.index}</td>
                        <td>{task.dueDate}</td>
                        <td>{task.task}</td>
                        <td>{task.priority}</td>
                        <td>{task.status}</td>
                        <td>{task.deferredDate}</td>
                        <td>{task.remarks}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>

            <aside className="card growth-notes-card">
              <div className="growth-notes-head">Notes</div>
              <div className="growth-notes-body">
                <p>Enter your notes here...</p>
                <ol>
                  {growthData.notes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ol>
              </div>
            </aside>
          </section>
        )}

        {activeTab === "videos" && (
          <section className="content-grid single-column">
            <article className="card">
              <div className="section-head">
                <div>
                  <h2>{dashboard.videos.heading || "YouTube Coaching Library"}</h2>
                  <p className="tracker-note">
                    Click a video card to open the YouTube lesson for the next most useful body area.
                  </p>
                </div>
              </div>
              <div className="tabs video-filters">
                {filters.map((filter) => (
                  <button
                    key={filter}
                    className={`tab${activeFilter === filter ? " active" : ""}`}
                    onClick={() => setActiveFilter(filter)}
                  >
                    {filter}
                  </button>
                ))}
              </div>

              <div className="video-grid">
                {recommendedVideos.map((item, index) => (
                  <a className="video-card video-link-card" key={`video-${index}`} href={item.url} target="_blank" rel="noreferrer">
                    <img className="video-thumb-image" src={getYoutubeThumbnail(item.url)} alt={item.title || "Workout video"} />
                    <div className="video-form">
                      <div className="video-badge-row">
                        <span className="video-badge">{item.tag}</span>
                        <span className="video-badge subtle">{item.length}</span>
                      </div>
                      <h3>{item.title}</h3>
                      <p>{`Best next lesson for ${BODY_AREA_LABELS[item.bodyArea] || item.tag}.`}</p>
                      <span className="video-watch">Watch on YouTube</span>
                    </div>
                  </a>
                ))}
              </div>

              <div className="message">
                {recommendedVideos.length === 0
                  ? "No videos match the active filter yet."
                  : `${recommendedVideos.length} recommended YouTube lesson(s) ready to watch.`}
              </div>
            </article>
          </section>
        )}

        {activeTab === "reset" && (
          <section className="content-grid single-column">
            <article className="card">
              <div className="section-head">
                <h2>Reset</h2>
              </div>
              <Field
                label="Heading"
                value={dashboard.reset.heading}
                onChange={(value) => update(["reset", "heading"], value)}
              />
              <Area
                label="Description"
                value={dashboard.reset.description}
                onChange={(value) => update(["reset", "description"], value)}
              />
              <div className="steps">
                {dashboard.reset.steps.map((step, index) => (
                  <div className="step-card" key={`step-${index}`}>
                    <div className="step-index">{String(index + 1).padStart(2, "0")}</div>
                    <Field
                      label="Step Name"
                      value={step.name}
                      onChange={(value) => update(["reset", "steps", index, "name"], value)}
                    />
                    <Field
                      label="Duration"
                      value={step.duration}
                      onChange={(value) => update(["reset", "steps", index, "duration"], value)}
                    />
                  </div>
                ))}
              </div>
            </article>
          </section>
        )}
      </div>
    </div>
  );
}

function Field({ label, value, onChange }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input value={value ?? ""} onChange={(event) => onChange(toNullableText(event.target.value))} />
    </label>
  );
}

function Area({ label, value, onChange }) {
  return (
    <label className="field">
      <span>{label}</span>
      <textarea rows="4" value={value ?? ""} onChange={(event) => onChange(toNullableText(event.target.value))} />
    </label>
  );
}

function LineGraph({ points }) {
  const width = 420;
  const height = 170;
  const padding = 18;
  const safePoints = points.length > 0 ? points : [{ label: "Now", value: 0 }];
  const maxValue = Math.max(...safePoints.map((point) => point.value), 1);
  const graphPoints = safePoints.map((point, index) => {
    const x = safePoints.length === 1
      ? width / 2
      : padding + (index / (safePoints.length - 1)) * (width - padding * 2);
    const y = height - padding - (point.value / maxValue) * (height - padding * 2);
    return { ...point, x, y };
  });
  const polyline = graphPoints.map((point) => `${point.x},${point.y}`).join(" ");

  return (
    <div className="line-graph">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Weekly training progress line graph">
        <polyline className="line-graph-fill" points={`${padding},${height - padding} ${polyline} ${width - padding},${height - padding}`} />
        <polyline className="line-graph-stroke" points={polyline} />
        {graphPoints.map((point) => (
          <circle key={point.label} className="line-graph-dot" cx={point.x} cy={point.y} r="4" />
        ))}
      </svg>
      <div className="line-graph-labels">
        {graphPoints.map((point) => (
          <span key={point.label}>{point.label}</span>
        ))}
      </div>
    </div>
  );
}

function normalizeDashboard(data = {}) {
  return {
    hero: {
      ...initialDashboard.hero,
      ...(data.hero || {})
    },
    workoutPlan: {
      ...initialDashboard.workoutPlan,
      ...(data.workoutPlan || {}),
      headers: {
        ...initialDashboard.workoutPlan.headers,
        ...(data.workoutPlan?.headers || {})
      },
      days: normalizeWorkoutDays(data.workoutPlan?.days),
      rows: normalizeRows(data.workoutPlan?.rows)
    },
    streak: {
      ...initialDashboard.streak,
      ...(data.streak || {}),
      days: normalizeDays(data.streak?.days)
    },
    growth: {
      ...initialDashboard.growth,
      ...(data.growth || {}),
      bars: normalizeBars(data.growth?.bars),
      history: normalizeGrowthHistory(data.growth?.history)
    },
    videos: {
      ...initialDashboard.videos,
      ...(data.videos || {}),
      filters: normalizeFilters(data.videos?.filters),
      items: normalizeVideoItems(data.videos?.items)
    },
    reset: {
      ...initialDashboard.reset,
      ...(data.reset || {}),
      steps: normalizeResetSteps(data.reset?.steps)
    }
  };
}

function normalizeRows(rows) {
  const source = Array.isArray(rows) && rows.length > 0 ? rows : initialDashboard.workoutPlan.rows;
  return source.map((row) => ({
    name: row?.name ?? row?.exercise ?? null,
    detail: row?.detail ?? row?.target ?? null,
    bodyArea: row?.bodyArea ?? inferBodyArea(row?.name ?? row?.exercise, row?.detail ?? row?.target),
    days: normalizeCheckedDays(row?.days, row?.schedule, row?.done)
  }));
}

function normalizeWorkoutDays(days) {
  const source = Array.isArray(days) ? days : [];
  return Array.from({ length: 7 }, (_, index) => source[index] ?? WEEK_DAYS[index]);
}

function normalizeCheckedDays(days, legacySchedule, legacyDone) {
  if (Array.isArray(days)) {
    return Array.from({ length: 7 }, (_, index) => Boolean(days[index]));
  }

  const nextDays = Array.from({ length: 7 }, () => false);
  const legacyIndex = WEEK_DAYS.findIndex((day) => day.toLowerCase() === String(legacySchedule || "").slice(0, 3).toLowerCase());

  if (legacyIndex >= 0) {
    nextDays[legacyIndex] = Boolean(legacyDone);
  }

  return nextDays;
}

function createResetWorkoutPlan() {
  return {
    ...deepClone(initialDashboard.workoutPlan),
    rows: initialDashboard.workoutPlan.rows.map((row) => ({
      ...row,
      days: Array.from({ length: 7 }, () => false)
    }))
  };
}

function clearWorkoutChecks(workoutPlan) {
  return {
    ...deepClone(workoutPlan),
    rows: workoutPlan.rows.map((row) => ({
      ...row,
      days: Array.from({ length: 7 }, () => false)
    }))
  };
}

function buildNextWeekWorkoutPlan(workoutPlan, history) {
  const recommendation = buildRecommendedWorkoutPlan(workoutPlan, history);
  const templates = recommendation.focusOrder.flatMap((area) => BODY_AREA_WORKOUTS[area] || []);
  const existingLength = workoutPlan.rows.length || weeklyWorkoutRows.length;
  const nextRows = Array.from({ length: existingLength }, (_, index) => {
    const template = templates[index % templates.length] || weeklyWorkoutRows[index % weeklyWorkoutRows.length];
    return {
      ...template,
      days: Array.from({ length: 7 }, () => false)
    };
  });

  return {
    ...deepClone(workoutPlan),
    rows: nextRows
  };
}

function buildRecommendedWorkoutPlan(workoutPlan, history = initialDashboard.growth.history) {
  const rows = Array.isArray(workoutPlan?.rows) ? workoutPlan.rows : [];
  const areaCounts = countBodyAreaTicks(rows, history);
  const sortedAreas = [...BODY_AREAS].sort((left, right) => areaCounts[left] - areaCounts[right]);
  const primaryFocus = BODY_AREA_LABELS[sortedAreas[0]];
  const suggestions = sortedAreas.slice(0, 3).flatMap((area) => BODY_AREA_WORKOUTS[area] || []).slice(0, 3);

  return {
    areaCounts,
    focusOrder: sortedAreas,
    primaryFocus,
    suggestions
  };
}

function buildRecommendedVideos(videos, focusOrder) {
  const source = normalizeVideoItems(videos?.items);
  const library = [...source, BODY_AREA_TUTORIALS.core, BODY_AREA_TUTORIALS.mobility, BODY_AREA_TUTORIALS.dips];
  const unique = [];
  const seen = new Set();

  for (const area of focusOrder) {
    for (const item of library) {
      if (item.bodyArea !== area || seen.has(item.url)) {
        continue;
      }

      seen.add(item.url);
      unique.push(item);
    }
  }

  for (const item of library) {
    if (seen.has(item.url)) {
      continue;
    }

    seen.add(item.url);
    unique.push(item);
  }

  return unique;
}

function buildGrowthData(workoutPlan, history = initialDashboard.growth.history) {
  const rows = Array.isArray(workoutPlan?.rows)
    ? workoutPlan.rows.filter((row) => row?.name || row?.detail)
    : [];
  const exerciseCount = rows.length;
  const totalSlots = rows.reduce((total, row) => total + (Array.isArray(row.days) ? row.days.length : 0), 0);
  const completedCount = rows.reduce((total, row) => total + row.days.filter(Boolean).length, 0);
  const pendingCount = Math.max(0, totalSlots - completedCount);
  const dayStats = WEEK_DAYS.map((label, dayIndex) => {
    const tickCount = rows.reduce((total, row) => total + (row.days?.[dayIndex] ? 1 : 0), 0);
    const completed = tickCount >= 4;
    const status = completed ? "Completed" : tickCount === 0 ? "Not Started" : "In Progress";

    return {
      label,
      tickCount,
      completed,
      status,
      ticksLeft: Math.max(0, 4 - tickCount)
    };
  });
  const completedDays = dayStats.filter((day) => day.completed).length;
  const inProgressCount = dayStats.filter((day) => day.status === "In Progress").length;
  const notStartedCount = dayStats.filter((day) => day.status === "Not Started").length;
  const completionPercent = dayStats.length === 0 ? 0 : Math.round((completedDays / dayStats.length) * 100);
  const streakCount = buildLongestStreak(dayStats.map((day) => day.completed));
  const isWeekComplete = dayStats.length > 0 && dayStats.every((day) => day.completed);
  const totalCompletedDaysAllTime = history.totalCompletedDays + completedDays;
  const totalCompletedTicksAllTime = history.totalCompletedTicks + completedCount;
  const totalWeekSlotsAllTime = history.totalWeekSlots + totalSlots;
  const completedWeeksAllTime = history.completedWeeks;
  const weeklyStreak = history.weeklyStreak + (isWeekComplete ? 1 : 0);
  const totalDaysTrackedAllTime = history.completedWeeks * WEEK_DAYS.length + dayStats.length;
  const currentWeekNumber = (completedWeeksAllTime % WEEK_CYCLE) + 1;
  const totalDayCompletionPercent =
    totalDaysTrackedAllTime === 0 ? 0 : Math.round((totalCompletedDaysAllTime / totalDaysTrackedAllTime) * 100);
  const totalTickCompletionPercent =
    totalWeekSlotsAllTime === 0 ? 0 : Math.round((totalCompletedTicksAllTime / totalWeekSlotsAllTime) * 100);
  const summaryCards = [
    { label: "Total Days", value: totalDaysTrackedAllTime, meta: "All weeks", tone: "blue" },
    {
      label: "Completed Days",
      value: totalCompletedDaysAllTime,
      meta: `${totalDayCompletionPercent}%`,
      tone: "red"
    },
    { label: "This Week", value: completedDays, meta: `${completionPercent}%`, tone: "violet" },
    {
      label: "In Progress",
      value: inProgressCount,
      meta: `${dayStats.length === 0 ? 0 : Math.round((inProgressCount / dayStats.length) * 100)}%`,
      tone: "gold"
    },
    {
      label: "Completed Ticks",
      value: totalCompletedTicksAllTime,
      meta: `${totalTickCompletionPercent}%`,
      tone: "slate"
    },
    { label: "Week Streak", value: weeklyStreak, meta: `${completedWeeksAllTime + (isWeekComplete ? 1 : 0)} week(s) done`, tone: "green" }
  ];
  const workoutBars = dayStats.map((day) => ({
    label: day.label,
    value: day.tickCount,
    tone: day.completed ? "green" : day.tickCount > 0 ? "gold" : "slate"
  }));
  const recentProgress = [...history.weeklyProgress, completedCount].slice(-12);
  const progressGraph = recentProgress.map((value, index, array) => ({
    label: index === array.length - 1 ? `W${currentWeekNumber}` : `W${Math.max(1, currentWeekNumber - (array.length - index - 1))}`,
    value,
    tone: index === array.length - 1 ? "blue" : "green"
  }));

  const statusData = [
    { label: "Completed", value: completedDays, tone: "green" },
    { label: "In Progress", value: inProgressCount, tone: "gold" },
    { label: "Not Started", value: notStartedCount, tone: "red" }
  ];
  const taskRows = dayStats.map((day, index) => {
    return {
      index: String(index + 1).padStart(2, "0"),
      dueDate: day.label,
      task: `${day.tickCount} tick(s) logged`,
      priority: day.completed ? "High" : day.tickCount >= 2 ? "Normal" : "Low",
      status: day.status,
      deferredDate: day.completed ? "Goal met" : `${day.ticksLeft} more tick(s) needed`,
      remarks: day.completed ? "Day completed" : "Need at least 4 ticks"
    };
  });
  const notes = [
    `${completedDays} day(s) are completed with 4 or more ticks.`,
    pendingCount > 0 ? `${pendingCount} total boxes are still unchecked this week.` : "All workout boxes are checked.",
    weeklyStreak > 0 ? `Weekly streak is ${weeklyStreak} completed week(s).` : "Finish one full week to start the weekly streak."
  ];

  return {
    completedCount,
    completionPercent,
    completedWeeksAllTime,
    completedDaysThisWeek: completedDays,
    dayStats,
    exerciseCount,
    isWeekComplete,
    currentWeekNumber,
    maxStatusValue: Math.max(...statusData.map((item) => item.value), 0),
    notes,
    pendingCount,
    progressGraph,
    statusData,
    streakCount,
    summaryCards,
    taskRows,
    totalSlots,
    totalCompletedDaysAllTime,
    totalCompletedTicksAllTime,
    totalTickCompletionPercent,
    totalWeekSlotsAllTime,
    weeklyStreak,
    workoutBars
  };
}

function normalizeGrowthHistory(history) {
  return {
    completedWeeks: history?.completedWeeks ?? 0,
    weeklyStreak: history?.weeklyStreak ?? 0,
    totalCompletedDays: history?.totalCompletedDays ?? 0,
    totalCompletedTicks: history?.totalCompletedTicks ?? 0,
    totalWeekSlots: history?.totalWeekSlots ?? 0,
    weeklyProgress: Array.isArray(history?.weeklyProgress) ? history.weeklyProgress : []
  };
}

function normalizeVideoItems(items) {
  const source = Array.isArray(items) && items.length > 0 ? items : initialDashboard.videos.items;
  return source.map((item) => ({
    title: item?.title ?? null,
    bodyArea: item?.bodyArea ?? inferBodyArea(item?.title, item?.tag),
    tag: item?.tag ?? null,
    length: item?.length ?? null,
    url: item?.url ?? null
  }));
}

function countBodyAreaTicks(rows, history) {
  const counts = Object.fromEntries(BODY_AREAS.map((area) => [area, 0]));

  for (const row of rows) {
    const area = row.bodyArea ?? inferBodyArea(row.name, row.detail);
    if (!counts[area] && counts[area] !== 0) {
      continue;
    }

    counts[area] += row.days.filter(Boolean).length;
  }

  if (history.completedWeeks > 0) {
    const averageWeekTicks = history.totalCompletedTicks / history.completedWeeks;
    counts.mobility += Math.round(averageWeekTicks * 0.1);
  }

  return counts;
}

function inferBodyArea(name, detail) {
  const text = `${name || ""} ${detail || ""}`.toLowerCase();
  if (text.includes("pull") || text.includes("row")) {
    return "pull";
  }
  if (text.includes("squat") || text.includes("lunge") || text.includes("leg")) {
    return "legs";
  }
  if (text.includes("plank") || text.includes("core") || text.includes("dead bug")) {
    return "core";
  }
  if (text.includes("mobility") || text.includes("stretch") || text.includes("recovery")) {
    return "mobility";
  }
  return "push";
}

function getYoutubeThumbnail(url) {
  const id = extractYoutubeId(url);
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : "";
}

function extractYoutubeId(url) {
  if (!url) {
    return "";
  }

  try {
    const parsedUrl = new URL(url);
    return parsedUrl.searchParams.get("v") || "";
  } catch {
    return "";
  }
}

function buildLongestStreak(values) {
  let longest = 0;
  let current = 0;

  for (const value of values) {
    if (value) {
      current += 1;
      longest = Math.max(longest, current);
    } else {
      current = 0;
    }
  }

  return longest;
}

function normalizeDays(days) {
  const source = Array.isArray(days) ? days : [];
  return Array.from({ length: 31 }, (_, index) => source[index] ?? null);
}

function normalizeBars(bars) {
  const source = Array.isArray(bars) ? bars : [];
  return Array.from({ length: 8 }, (_, index) => source[index] ?? null);
}

function normalizeFilters(filters) {
  const source = Array.isArray(filters) ? filters : [];
  return Array.from({ length: 6 }, (_, index) => {
    if (index === 0) {
      return source[index] || "All";
    }

    return source[index] ?? null;
  });
}

function normalizeResetSteps(steps) {
  const source = Array.isArray(steps) && steps.length > 0 ? steps : initialDashboard.reset.steps;
  return source.map((step) => ({
    name: step?.name ?? null,
    duration: step?.duration ?? null
  }));
}

function deepClone(value) {
  return JSON.parse(JSON.stringify(value));
}

function toNullableText(value) {
  return value.trim() === "" ? null : value;
}

function toNullableNumber(value) {
  return value === "" ? null : Number(value);
}

function clampNumber(value) {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return 0;
  }

  return Math.max(0, Math.min(100, value));
}

export default App;
