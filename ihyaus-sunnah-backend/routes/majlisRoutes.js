import express from "express";

import {
  createMajlis,
  getAllMajlis,
  getSingleMajlis,
  updateMajlis,
  deleteMajlis,
} from "../controllers/majlisController.js";

import { authenticate, optionalAuthenticate } from "../middleware/authMiddleware.js";
import { authorizeCrud } from "../middleware/crudAuthorization.js";

const router = express.Router();


// =========================
// PUBLIC ROUTES
// =========================
router.get("/", optionalAuthenticate, getAllMajlis);
router.get("/:id", optionalAuthenticate, getSingleMajlis);


// =========================
// PROTECTED ROUTES (ADMIN)
// =========================
router.post("/", authenticate, authorizeCrud, createMajlis);

router.patch("/:id", authenticate, authorizeCrud, updateMajlis);

router.delete("/:id", authenticate, authorizeCrud, deleteMajlis);

export default router;
