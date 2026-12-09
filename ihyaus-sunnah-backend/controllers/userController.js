import User from "../models/user.js";
import bcrypt from "bcrypt";
import { recordActivity } from "../utils/auditActivity.js";
import { createUserSchema } from "../validators/authValidator.js";
import { BCRYPT_SALT_ROUNDS } from "../utils/tokenUtils.js";

const getPublicUserFields = "-password -resetPasswordToken -resetPasswordExpiresAt";

export const createUser = async (req, res) => {
  try {
    const result = createUserSchema.safeParse(req.body);
    if (!result.success) return res.status(400).json({ success: false, message: "Invalid input", errors: result.error.issues });
    const { name, email, role, temporaryPassword } = result.data;
    const normalizedEmail = email.toLowerCase();
    if (await User.exists({ email: normalizedEmail })) return res.status(409).json({ success: false, message: "An account with this email already exists" });
    const user = await User.create({ name, email: normalizedEmail, role, password: await bcrypt.hash(temporaryPassword, BCRYPT_SALT_ROUNDS), mustChangePassword: true, isActive: true });
    await recordActivity({ type: "user", action: "created", details: "User account created", reference: String(user._id), user: req.user.userId });
    return res.status(201).json({ success: true, message: "User account created. The user must change the temporary password at first sign-in.", data: await User.findById(user._id).select(getPublicUserFields) });
  } catch (error) {
    console.error("Create user error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to create user account" });
  }
};

export const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select(getPublicUserFields);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    return res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error("Get current user error:", error.message);
    res.status(500).json({
      success: false,
      message: "Request could not be completed"
    });
  }
};

export const updateCurrentUser = async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const avatar = String(req.body.avatar || "").trim();

    if (!name || name.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Name must be at least 2 characters"
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user.userId,
      { name, avatar },
      { new: true, runValidators: true }
    ).select(getPublicUserFields);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    return res.json({
      success: true,
      message: "Profile updated successfully",
      data: user
    });
  } catch (error) {
    console.error("Update current user error:", error.message);
    res.status(500).json({
      success: false,
      message: "Request could not be completed"
    });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, role, isActive } = req.query;

    const filter = {};

    if (role) filter.role = role;
    if (isActive !== undefined) filter.isActive = isActive === "true";

  
    const skip = (page - 1) * limit;

  
    const users = await User.find(filter)
      .select(getPublicUserFields)
      .skip(skip)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(filter);

    return res.json({
      success: true,
      data: users,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error("❌ Get users error:", error.message);
    res.status(500).json({
      success: false,
      message: "Request could not be completed"
    });
  }
};

export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id).select(getPublicUserFields);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    return res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error("❌ Get user error:", error.message);
    res.status(500).json({
      success: false,
      message: "Request could not be completed"
    });
  }
};

export const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (String(id) === String(req.user.userId)) {
      return res.status(400).json({ success: false, message: "You cannot change your own role" });
    }

  
    const validRoles = ["director", "admin", "staff"];
    if (!validRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: `Invalid role. Must be one of: ${validRoles.join(", ")}`
      });
    }

  
    const currentUser = await User.findById(id);
    if (!currentUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    if (currentUser.role === "director" && role !== "director") {
      const directorCount = await User.countDocuments({ role: "director" });
      if (directorCount === 1) {
        return res.status(400).json({
          success: false,
          message: "Cannot remove the last director. At least one director must exist."
        });
      }
    }

    
    const user = await User.findByIdAndUpdate(
      id,
      { role },
      { new: true }
    ).select("-password -resetPasswordToken -resetPasswordExpiresAt");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    await recordActivity({ type: "user", action: "role_changed", details: `Role changed to ${role}`, reference: String(user._id), user: req.user.userId });

    return res.json({
      success: true,
      message: "User role updated successfully",
      data: user
    });
  } catch (error) {
    console.error("❌ Update user role error:", error.message);
    res.status(500).json({
      success: false,
      message: "Request could not be completed"
    });
  }
};

export const toggleUserActive = async (req, res) => {
  try {
    const { id } = req.params;

    if (String(id) === String(req.user.userId)) {
      return res.status(400).json({ success: false, message: "You cannot deactivate your own account" });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    user.isActive = !user.isActive;
    await user.save();
    await recordActivity({ type: "user", action: user.isActive ? "activated" : "deactivated", details: "Account active state changed", reference: String(user._id), user: req.user.userId });

    return res.json({
      success: true,
      message: `User ${user.isActive ? "activated" : "deactivated"} successfully`,
      data: user
    });
  } catch (error) {
    console.error("❌ Toggle user active error:", error.message);
    res.status(500).json({
      success: false,
      message: "Request could not be completed"
    });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (String(id) === String(req.user.userId)) {
      return res.status(400).json({ success: false, message: "You cannot delete your own account" });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

  
    if (user.role === "director") {
      const directorCount = await User.countDocuments({ role: "director" });
      if (directorCount === 1) {
        return res.status(400).json({
          success: false,
          message: "Cannot delete the last director. At least one director must exist."
        });
      }
    }

    await User.findByIdAndDelete(id);
    await recordActivity({ type: "user", action: "deleted", details: "User account deleted", reference: String(id), user: req.user.userId });

    return res.json({
      success: true,
      message: "User deleted successfully"
    });
  } catch (error) {
    console.error("❌ Delete user error:", error.message);
    res.status(500).json({
      success: false,
      message: "Request could not be completed"
    });
  }
};
