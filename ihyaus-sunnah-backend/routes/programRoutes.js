import express from "express";
import {
  createProgram,
  getAllPrograms,
  getProgramBySlug,
  updateProgram,
  deleteProgram
} from "../controllers/programController.js";
import { authenticate, optionalAuthenticate } from "../middleware/authMiddleware.js";
import { authorizeCrud } from "../middleware/crudAuthorization.js";

const router = express.Router();

// Public routes (GET endpoints)
router.get("/", optionalAuthenticate, getAllPrograms);
router.get("/:slug", optionalAuthenticate, getProgramBySlug);

// Protected routes (POST, PATCH, DELETE)
router.post("/", authenticate, authorizeCrud, createProgram);
router.patch("/:id", authenticate, authorizeCrud, updateProgram);
router.delete("/:id", authenticate, authorizeCrud, deleteProgram);

export default router;
