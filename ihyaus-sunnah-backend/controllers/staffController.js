import { Staff } from "../models/Staff.js";
import { staffSchema } from "../validators/staffValidator.js";
import mongoose from "mongoose";
import { pickAllowedFields } from "../utils/pickAllowedFields.js";
import { isAdminUser } from "../middleware/authMiddleware.js";


const roleOrderMap = {
  "director": 1,
  "board": 2,
  "senior": 3,
  "staff-i": 4,
  "staff-ii": 5,
  "staff-iii": 6
};

const PUBLIC_STAFF_FIELDS = "name role position sections bio image";
const staffProjection = (req) => (isAdminUser(req.user) ? "" : PUBLIC_STAFF_FIELDS);

export const createStaff = async (req, res) => {
  try {
    const data = staffSchema.parse(req.body);
    const staff = await Staff.create(data);

    res.status(201).json({
      success: true,
      message: "Staff created successfully",
      data: staff
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Request could not be completed"
    });
  }
};

export const getAllStaff = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 50, 1), 100);
    const skip = (page - 1) * limit;

    const [staff, total] = await Promise.all([
      Staff.find()
        .select(staffProjection(req))
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Staff.countDocuments()
    ]);

    res.json({
      success: true,
      data: staff,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    res.status(500).json({ message: "Request could not be completed" });
  }
};

const escapeRegExp = (string) => string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const getFilteredStaff = async (req, res) => {
  try {
    const { role, name, section } = req.query;
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 50, 1), 100);
    const filter = {};
    const skip = (page - 1) * limit;

    if (role) filter.role = role;
    if (section) filter.sections = section;
    if (name) {
      filter.name = { $regex: escapeRegExp(name), $options: "i" };
    }

    const [staff, total] = await Promise.all([
      Staff.find(filter)
        .select(staffProjection(req))
        .skip(skip)
        .limit(limit)
        .lean(),
      Staff.countDocuments(filter)
    ]);
    
    // Sort by role order manually if needed or via aggregation
    const sortedStaff = staff.sort((a, b) => {
      return (roleOrderMap[a.role] || 99) - (roleOrderMap[b.role] || 99);
    });

    res.json({
      success: true,
      data: sortedStaff,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    res.status(500).json({ message: "Request could not be completed" });
  }
};



export const getStaffById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid ID" });
    }

    const staff = await Staff.findById(id).select(staffProjection(req));

    if (!staff) {
      return res.status(404).json({ message: "Not found" });
    }

    res.json({ success: true, data: staff });

  } catch (error) {
    res.status(500).json({ message: "Request could not be completed" });
  }
};


export const updateStaff = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid ID" });
    }

    const updates = pickAllowedFields(req.body, ["name", "phone", "email", "address", "role", "position", "department", "sections", "bio", "maritalStatus", "image", "occupation", "academicStatus"]);
    const updated = await Staff.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Not found" });
    }

    res.json({
      success: true,
      message: "Updated successfully",
      data: updated
    });

  } catch (error) {
    res.status(400).json({ message: "Request could not be completed" });
  }
};



export const deleteStaff = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid ID" });
    }

    const deleted = await Staff.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ message: "Not found" });
    }

    res.json({
      success: true,
      message: "Deleted successfully"
    });

  } catch (error) {
    res.status(500).json({ message: "Request could not be completed" });
  }
};

export const deleteAllStaff = async (req, res) => {
  try {
    await Staff.deleteMany({});

    res.json({
      success: true,
      message: "All staff deleted"
    });

  } catch (error) {
    res.status(500).json({ message: "Request could not be completed" });
  }
};
