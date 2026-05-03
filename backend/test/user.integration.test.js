import request from "supertest";

// Set test environment before importing modules
process.env.NODE_ENV = "test";

import { initializeApp } from "../src/app.js";
import AppDataSource from "../src/config/data-source.js";
import User from "../src/entities/User.js";

describe("POST /users", () => {
  let app;
  let userRepository;
  const testEmail = `integration-${Date.now()}@example.com`;

  beforeAll(async () => {
    
    // Initialize database connection
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
    }
    
    // Drop and recreate schema
    try {
      await AppDataSource.dropDatabase();
    } catch (e) {
      // Database might not exist yet
    }
    
    await AppDataSource.synchronize();
    
    app = await initializeApp();
    userRepository = AppDataSource.getRepository(User);
  });

  afterAll(async () => {
    if (userRepository) {
      await userRepository.delete({ email: testEmail });
    }
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  });

  it("creates a user successfully and stores it in PostgreSQL", async () => {
    const payload = {
      name: "Integration Test User",
      email: testEmail,
      password: "Password123!",
      age: 25,
      role: "user"
    };

    const response = await request(app)
      .post("/users")
      .send(payload)
      .expect(201);

    expect(response.body).toHaveProperty("message", "User created successfully");
    expect(response.body.user).toMatchObject({
      name: payload.name,
      email: payload.email,
      age: payload.age,
      role: payload.role
    });
    expect(response.body.user).toHaveProperty("id");

    const savedUser = await userRepository.findOneBy({ email: payload.email });
    expect(savedUser).not.toBeNull();
    expect(savedUser.name).toBe(payload.name);
    expect(savedUser.age).toBe(payload.age);
    expect(savedUser.role).toBe(payload.role);
    expect(savedUser.password).not.toBe(payload.password);
  });
});
