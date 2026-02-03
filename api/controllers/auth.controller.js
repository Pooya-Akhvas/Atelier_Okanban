import { User } from "../models/index.js";
import { StatusCodes } from "http-status-codes";
import argon2 from "argon2";
import jwt from "jsonwebtoken";
import "dotenv/config";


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

export async function loginUser(req, res) {
    // On recupere l'utilisateur via son username
    const user = await User.findOne({
        where: {
            username: req.body.username
        }
    });
    // On verifie si l'utilisateur n'existe pas ou si le mot de passe n'est pas le bon
    if(!user || await !argon2.verify(user.password, req.body.password)) {
        return res.status(StatusCodes.UNAUTHORIZED).json({error: 'Invalid username or password'});
    }
    const token = jwt.sign({user_id: user.id}, process.env.JWT_SECRET, {
        expiresIn: "1d"
    });
    res.status(StatusCodes.OK).json({token: token});
}