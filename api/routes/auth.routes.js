import express from "express";
import { registerUser } from "../controllers/auth.controller.js";
import { validateAuthRegister } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post('/register', validateAuthRegister, registerUser);

export default router;
