export const defaultDashboard = {
  hero: {
    eyebrow: null,
    title: null,
    description: null,
    status: null
  },
  progress: {
    heading: null,
    subheading: null,
    changeLabel: null,
    points: [null, null, null, null, null, null, null, null]
  },
  streak: {
    title: null,
    summary: null,
    days: Array.from({ length: 31 }, () => null)
  },
  feed: [
    { title: null, description: null },
    { title: null, description: null },
    { title: null, description: null }
  ],
  radialStats: [
    { label: null, value: null, progress: null },
    { label: null, value: null, progress: null },
    { label: null, value: null, progress: null }
  ],
  growth: {
    heading: null,
    subheading: null,
    metrics: [
      { label: null, value: null },
      { label: null, value: null },
      { label: null, value: null }
    ],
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
  coach: {
    title: null,
    description: null,
    notes: [null, null, null]
  },
  videos: {
    heading: "YouTube Coaching Library",
    filters: ["All", "Push", "Pull", "Legs", "Core", "Recovery"],
    items: [
      {
        title: "How to Do a Push-Up",
        bodyArea: "push",
        tag: "Push",
        length: "2 min",
        url: "https://www.youtube.com/watch?v=gwPJw_p3h6g"
      },
      {
        title: "Pull Ups For Beginners",
        bodyArea: "pull",
        tag: "Pull",
        length: "11 min",
        url: "https://www.youtube.com/watch?v=6GWT7GLXE3c"
      },
      {
        title: "Bodyweight Leg Workout At Home",
        bodyArea: "legs",
        tag: "Legs",
        length: "13 min",
        url: "https://www.youtube.com/watch?v=7hsDx8JNRGY"
      }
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
  },
  workoutPlan: {
    title: "Weekly Workout Tracker",
    note: "Exercises stay on the left. Tick the box for each day when you complete that workout.",
    headers: {
      schedule: "Exercise",
      exercise: "Plan",
      target: "Week"
    },
    days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    rows: [
      {
        name: "Push Ups",
        detail: "3 sets x 15 reps",
        bodyArea: "push",
        days: [true, false, true, false, true, false, false]
      },
      {
        name: "Chair Dips",
        detail: "3 sets x 12 reps",
        bodyArea: "push",
        days: [true, false, true, false, true, false, false]
      },
      {
        name: "Pull Ups",
        detail: "4 sets x 6 reps",
        bodyArea: "pull",
        days: [false, true, false, true, false, false, false]
      },
      {
        name: "Plank Hold",
        detail: "3 rounds x 45 sec",
        bodyArea: "core",
        days: [false, true, false, true, false, true, false]
      },
      {
        name: "Bodyweight Squats",
        detail: "4 sets x 20 reps",
        bodyArea: "legs",
        days: [false, false, true, false, true, false, false]
      },
      {
        name: "Mobility Flow",
        detail: "15 min hip and shoulder recovery",
        bodyArea: "mobility",
        days: [false, false, false, true, false, true, false]
      }
    ]
  }
};
