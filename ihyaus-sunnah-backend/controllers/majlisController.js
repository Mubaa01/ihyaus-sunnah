// controllers/majlisController.js

import { Majlis } from "../models/Majlis.js";
import { recordActivity } from "../utils/auditActivity.js";


// ========================================
// CREATE MAJLIS
// ========================================
export const createMajlis = async (req, res) => {
  try {
    const majlis = await Majlis.create(req.body);
    await recordActivity({ type: "majlis", action: "created", details: "Majlis created", reference: String(majlis._id), user: req.user.userId });

    res.status(201).json({
      success: true,
      message: "Majlis created successfully",
      data: majlis,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Request could not be completed",
    });
  }
};


// ========================================
// GET ALL MAJLIS
// ========================================
export const getAllMajlis = async (req, res) => {
  try {
    const {
      type,
      status,
      featured,
      category,
      level,
    } = req.query;

    const filter = {};
    if (!req.user) filter.published = true;

    // =========================
    // FILTERS
    // =========================
    if (type) {
      filter.type = type;
    }

    if (status) {
      filter.status = status;
    }

    if (featured !== undefined) {
      filter.featured = featured === "true";
    }

    if (category) {
      filter["book.category"] = category;
    }

    if (level) {
      filter.level = level;
    }

    const majlis = await Majlis.find(filter).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      total: majlis.length,
      data: majlis,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Request could not be completed",
    });
  }
};


// ========================================
// GET SINGLE MAJLIS
// ========================================
export const getSingleMajlis = async (req, res) => {
  try {
    const { id } = req.params;

    const majlis = await Majlis.findOne({ _id: id, ...(req.user ? {} : { published: true }) });

    if (!majlis) {
      return res.status(404).json({
        success: false,
        message: "Majlis not found",
      });
    }

    res.status(200).json({
      success: true,
      data: majlis,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Request could not be completed",
    });
  }
};


// ========================================
// UPDATE MAJLIS
// ========================================
export const updateMajlis = async (req, res) => {
  try {
    const { id } = req.params;

    const updatedMajlis = await Majlis.findByIdAndUpdate(
      id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedMajlis) {
      return res.status(404).json({
        success: false,
        message: "Majlis not found",
      });
    }

    await recordActivity({ type: "majlis", action: "updated", details: "Majlis updated", reference: String(updatedMajlis._id), user: req.user.userId });

    res.status(200).json({
      success: true,
      message: "Majlis updated successfully",
      data: updatedMajlis,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Request could not be completed",
    });
  }
};


// ========================================
// DELETE MAJLIS
// ========================================
export const deleteMajlis = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedMajlis = await Majlis.findByIdAndDelete(id);

    if (!deletedMajlis) {
      return res.status(404).json({
        success: false,
        message: "Majlis not found",
      });
    }

    await recordActivity({ type: "majlis", action: "deleted", details: "Majlis deleted", reference: String(deletedMajlis._id), user: req.user.userId });

    res.status(200).json({
      success: true,
      message: "Majlis deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Request could not be completed",
    });
  }
};
