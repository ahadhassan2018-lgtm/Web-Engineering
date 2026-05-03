import dotenv from "dotenv";
import { initializeApp } from "./app.js";

dotenv.config();

const PORT = process.env.PORT || 3000;

initializeApp()
  .then((app) => {
    console.log("Database connected successfully");
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Database connection failed:", error);
  });
  