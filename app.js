const express = require("express");
const swaggerUi = require("swagger-ui-express");

const taskRoutes = require("./routes/taskroutes");
const swaggerDocument = require("./swagger/swagger.json");
const { initializeDatabase } = require("./config/db");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        message: "Welcome to FlyRank Task API"
    });
});

app.get("/health", (req, res) => {
    res.status(200).json({
        status: "OK"
    });
});

app.use("/tasks", taskRoutes);

app.use(
    "/api-docs",
    swaggerUi.serve,
    swaggerUi.setup(swaggerDocument)
);

app.use(errorHandler);

const PORT = 3000;

const startServer = async () => {
    try {
        await initializeDatabase();

        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Failed to start application:", error.message);
        process.exit(1);
    }
};

startServer();