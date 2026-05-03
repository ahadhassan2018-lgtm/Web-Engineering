import express from "express";
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import AppDataSource from "./config/data-source.js";
import User from "./entities/User.js";

dotenv.config();

const app = express();
app.use(express.json());

const attachRoutes = (userRepository) => {
  app.post("/users", async (req, res, next) => {
    try {
      const { name, email, age, password, role } = req.body;

      if (!name || !email || !password) {
        return res.status(400).json({
          message: "Name, email and password are required"
        });
      }

      const existingUser = await userRepository.findOneBy({ email });
      if (existingUser) {
        return res.status(400).json({
          message: "Email already exists"
        });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const newUser = userRepository.create({
        name,
        email,
        age,
        password: hashedPassword,
        role: role || "user"
      });

      const savedUser = await userRepository.save(newUser);

      res.status(201).json({
        message: "User created successfully",
        user: {
          id: savedUser.id,
          name: savedUser.name,
          email: savedUser.email,
          age: savedUser.age,
          role: savedUser.role
        }
      });
    } catch (error) {
      next(error);
    }
  });

  app.get("/users", async (req, res, next) => {
    try {
      const users = await userRepository.find();

      const safeUsers = users.map(({ password, refreshToken, ...user }) => user);

      res.json(safeUsers);
    } catch (error) {
      next(error);
    }
  });
};

export const initializeApp = async () => {
  if (!AppDataSource.isInitialized) {
    await AppDataSource.initialize();
  }
  const userRepository = AppDataSource.getRepository(User);
  attachRoutes(userRepository);
  return app;
};

export default app;
