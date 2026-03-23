import mongoose from "mongoose";

const nullableString = { type: String, default: null };
const nullableNumber = { type: Number, default: null };

const dashboardSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      required: true,
      unique: true,
      default: "primary-dashboard"
    },
    hero: {
      eyebrow: nullableString,
      title: nullableString,
      description: nullableString,
      status: nullableString
    },
    progress: {
      heading: nullableString,
      subheading: nullableString,
      changeLabel: nullableString,
      points: [nullableNumber]
    },
    streak: {
      title: nullableString,
      summary: nullableString,
      days: [{ type: Boolean, default: null }]
    },
    feed: [
      {
        title: nullableString,
        description: nullableString
      }
    ],
    radialStats: [
      {
        label: nullableString,
        value: nullableString,
        progress: nullableNumber
      }
    ],
    growth: {
      heading: nullableString,
      subheading: nullableString,
      metrics: [
        {
          label: nullableString,
          value: nullableString
        }
      ],
      bars: [nullableNumber],
      history: {
        completedWeeks: { type: Number, default: 0 },
        weeklyStreak: { type: Number, default: 0 },
        totalCompletedDays: { type: Number, default: 0 },
        totalCompletedTicks: { type: Number, default: 0 },
        totalWeekSlots: { type: Number, default: 0 },
        weeklyProgress: [{ type: Number, default: 0 }]
      }
    },
    coach: {
      title: nullableString,
      description: nullableString,
      notes: [nullableString]
    },
    videos: {
      heading: nullableString,
      filters: [nullableString],
      items: [
        {
          title: nullableString,
          bodyArea: nullableString,
          tag: nullableString,
          length: nullableString,
          url: nullableString
        }
      ]
    },
    reset: {
      heading: nullableString,
      description: nullableString,
      steps: [
        {
          name: nullableString,
          duration: nullableString
        }
      ]
    },
    workoutPlan: {
      title: nullableString,
      note: nullableString,
      headers: {
        schedule: nullableString,
        exercise: nullableString,
        target: nullableString
      },
      days: [nullableString],
      rows: [
        {
          name: nullableString,
          detail: nullableString,
          bodyArea: nullableString,
          days: [{ type: Boolean, default: false }]
        }
      ]
    }
  },
  {
    minimize: false,
    timestamps: true
  }
);

export const Dashboard = mongoose.model("Dashboard", dashboardSchema);
