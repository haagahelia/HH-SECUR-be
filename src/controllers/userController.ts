import { Request, Response } from "express";
import bcrypt from "bcrypt"
import { generateToken } from "../utils/jwt.js";
import repository from "../data/repository/repository.js";
import { sanitizeUser } from "../utils/utils.js";


// Login endpoint, returns valid JWT token on successful login
export const login = async (req: Request, res: Response) => {
    const { username, password } = req.body;

    if (!username || !password) {
        res.status(400).json({
            message: "Username and password are required",
        });
        return;
    }

    const user = await repository.findByUsername(username)

    if (!user) {
        res.status(401).json({
            message: "Invalid username or password",
        });
        return;
    }

    const passwordMatches = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatches) {
        res.status(401).json({
            message: "Invalid username or password",
        });
        return;
    }

    const token = generateToken({
        userId: user.id,
        username: user.username,
        email: user.email
    });

    res.json({
        message: "Login successful",
        username: user.username,
        role: user.role,
        token
    });
}

// Fetch all users
export const getUsers = async (req: Request, res: Response) => {
    const users = await repository.getUsers();
    res.json({
        users
    })
}

// Fetch a specific user by id
export const getUserById = async (req: Request, res: Response) => {
    const idRaw = (req.params.id);
    const id = parseInt(idRaw as string)
    if (Number.isNaN(id)) {
        res.status(400).json({
            message: `Requested id ${idRaw} is not a number`
        })
    } else {
        const user = await repository.getUser(id);
        if (!user) {
            res.status(404).json({
                message: `User by the id of ${id} does not exist`
            })
        } else {
            res.json({
                user,
            })
        }

    }
}

// Delete specific user by id
export const deleteUserbyId = async (req: Request, res: Response) => {
    const idRaw = (req.params.id);
    const id = parseInt(idRaw as string)
    if (Number.isNaN(id)) {
        res.status(400).json({
            message: `Requested id ${idRaw} is not a number`
        })
    } else {
        const user = await repository.getUser(id);
        if (!user) {
            res.status(404).json({
                message: `User by the id of ${id} does not exist`
            })
        } else {
            await repository.deleteUser(id);
            res.json({
                message: `User with id ${id} has been deleted`
            })
        }
    }
}

// Post a new user
export const postUser = async (req: Request, res: Response) => {
    if (!req.body.password) {
        res.status(422).json({
            message: "Password required."
        })
    }
    const hashedPassword = await bcrypt.hash(req.body.password, 10)
    const userPayLoad = {
        username: req.body.username,
        email: req.body.email,
        password_hash: hashedPassword,
        role: req.body.role
    }
    const user = await repository.createUser(userPayLoad);
    res.json({
        user,
    })
}

// Patch a specific user
export const updateUserById = async (req: Request, res: Response) => {
    const idRaw = (req.params.id);
    const id = parseInt(idRaw as string)
    if (Number.isNaN(id)) {
        res.status(400).json({
            message: `Requested id ${idRaw} is not a number`
        })
    } else {
        const user = await repository.getUser(id);
        if (!user) {
            res.status(404).json({
                message: `User by the id of ${id} does not exist`
            })
        } else {
            const { username, password_hash, email, role } = req.body;
            const user = await repository.updateUser(id, { username, email, password_hash, role });
            let userJson = {};
            if (user) {
                userJson = sanitizeUser(user)
            }
            res.json({
                message: `User with id ${id} has been updated`,
                user: userJson
            })
        }
    }
}

