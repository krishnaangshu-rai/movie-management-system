import { Router } from "express";
import authController from "./auth.controller.js";

// Create auth router
const router = Router();

// Admin login endpoint
router.post("/login", authController.login);

export default router;
