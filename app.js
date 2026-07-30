const express = require("express");
const swaggerUi = require("swagger-ui-express");

const taskRoutes = require("./routes/taskroutes");
const swaggerDocument = require("./swagger/swagger.json");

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

const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});