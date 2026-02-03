import express from "express";
import { registerUser, loginUser } from "../controllers/auth.controller.js";
import { validateAuthRegister, validateAuthLogin } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post('/register', validateAuthRegister, registerUser);
router.post('/login', validateAuthLogin, loginUser);

export default router;
