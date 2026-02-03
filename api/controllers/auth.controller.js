import { User } from "../models/index.js";
import { StatusCodes } from "http-status-codes";
import argon2 from "argon2";

export async function registerUser(req, res, next) {
    try {
        const user = await User.create({
            username: req.body.username,
            password: await argon2.hash(req.body.password)
        });
        res.status(StatusCodes.CREATED).json({
            id: user.id,
            username: user.username
        })
    } catch (error) {
        // Permet de verifier si un username equivalent existe deja
        if(error.name === "SequelizeUniqueConstraintError") {
            return res.status(StatusCodes.CONFLICT).json({error: "Username already exists"});
        }
        // Sinon, on transmet l'erreur a la suite de la pile d'execution
        next(error);
        // throw new Error('Internal server error');
    }
}