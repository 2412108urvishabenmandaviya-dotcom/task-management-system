import express from "express";
import Task from "../models/Task.js";
import auth from "../middleware/auth.js";

const router = express.Router();
router.use(auth);

router.get("/", async (req, res) => {
  try {
    const { search, status, priority, sort } = req.query;
    const filter = { user: req.userId };
    if (search) filter.title = { $regex: search, $options: "i" };
    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    let sortBy = { createdAt: -1 };
    if (sort === "dueDate") sortBy = { dueDate: 1 };

    const tasks = await Task.find(filter).sort(sortBy);
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/", async (req, res) => {
  try {
    if (!req.body.title) {
      return res.status(400).json({ message: "Title zaroori hai" });
    }
    const task = await Task.create({ ...req.body, user: req.userId });
    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      req.body,
      { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ message: "Task nahi mila" });
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      user: req.userId,
    });
    if (!task) return res.status(404).json({ message: "Task nahi mila" });
    res.json({ message: "Task delete ho gaya" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;