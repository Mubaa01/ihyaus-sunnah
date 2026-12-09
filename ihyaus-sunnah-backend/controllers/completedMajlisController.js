// controllers/completedMajlisController.js

import { CompletedMajlis } from "../models/CompletedMajlis.js";
import { pickAllowedFields } from "../utils/pickAllowedFields.js";
import { recordActivity } from "../utils/auditActivity.js";


// ========================================
// CREATE COMPLETED MAJLIS
// ========================================
export const createCompletedMajlis = async (req, res) => {
  try {
    const completedMajlis = await CompletedMajlis.create(
      pickAllowedFields(req.body, ["book", "studyPeriod", "summary", "featured", "image", "audio", "video"])
    );
    await recordActivity({ type: "completed_majlis", action: "created", details: "Completed majlis created", reference: String(completedMajlis._id), user: req.user.userId });

    res.status(201).json({
      success: true,
      message: "Completed majlis added successfully",
      data: completedMajlis,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Request could not be completed",
    });
  }
};


// ========================================
// GET ALL COMPLETED MAJLIS
// ========================================
export const getAllCompletedMajlis = async (req, res) => {
  try {
    const {
      category,
      featured,
    } = req.query;

    const filter = {};
    if (!req.user) filter.published = true;

    // =========================
    // FILTERS
    // =========================
    if (category) {
      filter["book.category"] = category;
    }

    if (featured !== undefined) {
      filter.featured = featured === "true";
    }

    const completedMajlis = await CompletedMajlis.find(filter).sort({
      "studyPeriod.completionDate": -1,
    });

    res.status(200).json({
      success: true,
      total: completedMajlis.length,
      data: completedMajlis,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Request could not be completed",
    });
  }
};


// ========================================
// GET SINGLE COMPLETED MAJLIS
// ========================================
export const getSingleCompletedMajlis = async (req, res) => {
  try {
    const { id } = req.params;

    const completedMajlis = await CompletedMajlis.findOne({ _id: id, ...(req.user ? {} : { published: true }) });

    if (!completedMajlis) {
      return res.status(404).json({
        success: false,
        message: "Completed majlis not found",
      });
    }

    res.status(200).json({
      success: true,
      data: completedMajlis,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Request could not be completed",
    });
  }
};


// ========================================
// UPDATE COMPLETED MAJLIS
// ========================================
export const updateCompletedMajlis = async (req, res) => {
  try {
    const { id } = req.params;

    const updates = pickAllowedFields(req.body, ["book", "studyPeriod", "summary", "featured", "image", "audio", "video"]);
    const updatedCompletedMajlis =
      await CompletedMajlis.findByIdAndUpdate(
        id,
        updates,
        {
          new: true,
          runValidators: true,
        }
      );

    if (!updatedCompletedMajlis) {
      return res.status(404).json({
        success: false,
        message: "Completed majlis not found",
      });
    }

    await recordActivity({ type: "completed_majlis", action: "updated", details: "Completed majlis updated", reference: String(updatedCompletedMajlis._id), user: req.user.userId });

    res.status(200).json({
      success: true,
      message: "Completed majlis updated successfully",
      data: updatedCompletedMajlis,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Request could not be completed",
    });
  }
};


// ========================================
// DELETE COMPLETED MAJLIS
// ========================================
export const deleteCompletedMajlis = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedCompletedMajlis =
      await CompletedMajlis.findByIdAndDelete(id);

    if (!deletedCompletedMajlis) {
      return res.status(404).json({
        success: false,
        message: "Completed majlis not found",
      });
    }

    await recordActivity({ type: "completed_majlis", action: "deleted", details: "Completed majlis deleted", reference: String(deletedCompletedMajlis._id), user: req.user.userId });

    res.status(200).json({
      success: true,
      message: "Completed majlis deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Request could not be completed",
    });
  }
};
