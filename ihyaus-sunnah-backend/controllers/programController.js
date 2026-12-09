import { Program } from "../models/Program.js";
import mongoose from "mongoose";
import { recordActivity } from "../utils/auditActivity.js";

export const createProgram = async (req, res) => {
  try {
    const program = await Program.create(req.body);
    await recordActivity({ type: "program", action: "created", details: "Program created", reference: String(program._id), user: req.user.userId });
    res.status(201).json({
      success: true,
      message: "Program created successfully",
      data: program
    });
  } catch (error) {
    res.status(400).json({ success: false, message: "Request could not be completed" });
  }
};

export const getAllPrograms = async (req, res) => {
  try {
    const { category, status, isFeatured } = req.query;
    const filter = {};
    if (!req.user) filter.status = "published";
    if (category) filter.category = category;
    if (status && req.user) filter.status = status;
    if (isFeatured) filter.isFeatured = isFeatured === "true";

    const programs = await Program.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, data: programs });
  } catch (error) {
    res.status(500).json({ success: false, message: "Request could not be completed" });
  }
};

export const getProgramBySlug = async (req, res) => {
  try {
    const { slug } = req.params;
    const program = await Program.findOne({ slug, ...(req.user ? {} : { status: "published" }) }).populate("staffHighlights.staffId", "name image position role");
    if (!program) return res.status(404).json({ success: false, message: "Program not found" });
    res.json({ success: true, data: program });
  } catch (error) {
    res.status(500).json({ success: false, message: "Request could not be completed" });
  }
};

export const updateProgram = async (req, res) => {
  try {
    const { id } = req.params;

    // Handle both MongoDB ObjectId and slug
    const query = mongoose.isValidObjectId(id)
      ? { _id: id }
      : { slug: id };

    const updated = await Program.findOneAndUpdate(query, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updated) return res.status(404).json({ success: false, message: "Program not found" });
    await recordActivity({ type: "program", action: "updated", details: "Program updated", reference: String(updated._id), user: req.user.userId });

    res.json({ success: true, message: "Program updated successfully", data: updated });
  } catch (error) {
    res.status(400).json({ success: false, message: "Request could not be completed" });
  }
};

export const deleteProgram = async (req, res) => {
  try {
    const { id } = req.params;

    // Handle both MongoDB ObjectId and slug
    const query = mongoose.isValidObjectId(id)
      ? { _id: id }
      : { slug: id };

    const deleted = await Program.findOneAndDelete(query);

    if (!deleted) return res.status(404).json({ success: false, message: "Program not found" });
    await recordActivity({ type: "program", action: "deleted", details: "Program deleted", reference: String(deleted._id), user: req.user.userId });

    res.json({ success: true, message: "Program deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Request could not be completed" });
  }
};
