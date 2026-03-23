import express from "express";
import { Dashboard } from "../models/dashboardModel.js";
import { defaultDashboard } from "../data/defaultDashboard.js";

const router = express.Router();

let memoryDashboard = structuredClone(defaultDashboard);

router.get("/", async (_request, response) => {
  try {
    if (Dashboard.db.readyState === 1) {
      let dashboard = await Dashboard.findOne({ singletonKey: "primary-dashboard" }).lean();

      if (!dashboard) {
        const createdDashboard = await Dashboard.create({
          singletonKey: "primary-dashboard",
          ...defaultDashboard
        });
        dashboard = createdDashboard.toObject();
      }

      return response.json({ data: stripMeta(dashboard) });
    }

    return response.json({ data: memoryDashboard, source: "memory" });
  } catch (error) {
    return response.status(500).json({ message: "Unable to load dashboard." });
  }
});

router.put("/", async (request, response) => {
  try {
    const payload = request.body;

    if (Dashboard.db.readyState === 1) {
      const dashboard = await Dashboard.findOneAndUpdate(
        { singletonKey: "primary-dashboard" },
        {
          singletonKey: "primary-dashboard",
          ...payload
        },
        {
          new: true,
          upsert: true,
          runValidators: true,
          setDefaultsOnInsert: true
        }
      ).lean();

      return response.json({ data: stripMeta(dashboard) });
    }

    memoryDashboard = payload;
    return response.json({ data: memoryDashboard, source: "memory" });
  } catch (error) {
    return response.status(400).json({ message: "Unable to save dashboard." });
  }
});

function stripMeta(document) {
  const { _id, singletonKey, createdAt, updatedAt, __v, ...dashboard } = document;
  return dashboard;
}

export default router;
