import 'dotenv/config';   // ✅ MUST be first line


import connectDB from "./src/config/db.js";
import app from "./app.js";
const startServer = async () => {
  try {
    const PORT = process.env.PORT || 4000;
    
    console.log("MongoDB URI:", process.env.MONGODB_URI);
    console.log("Loaded port:", PORT);

    await connectDB();

    app.on("error", (error) => {
      console.error("App error:", error);
      throw error;
    });

    app.listen(PORT, () => {
      console.log(`Server is running at port ${PORT}`);

    });
  } catch (error) {
    console.error("MongoDB connection failed:", error);
  }
};

startServer();
