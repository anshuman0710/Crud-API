const dotenv = require("dotenv");
const { Pool } = require("pg");

dotenv.config();

if (!process.env.DATABASE_URL) {
	throw new Error("DATABASE_URL environment variable is required");
}

const pool = new Pool({
	connectionString: process.env.DATABASE_URL
});

const initializeDatabase = async () => {
	await pool.query("SELECT 1");
	console.log("PostgreSQL connected");

	await pool.query(`
		CREATE TABLE IF NOT EXISTS tasks (
			id SERIAL PRIMARY KEY,
			title TEXT NOT NULL,
			done BOOLEAN NOT NULL DEFAULT FALSE
		);
	`);

	const countResult = await pool.query("SELECT COUNT(*)::int AS total FROM tasks;");

	if (countResult.rows[0].total === 0) {
		await pool.query(
			`INSERT INTO tasks (title, done)
			 VALUES ($1, $2), ($3, $4), ($5, $6);`,
			[
				"Learn Node.js", false,
				"Build CRUD API", false,
				"Submit Assignment", false
			]
		);
	}

	console.log("Database initialized");
};

module.exports = {
	pool,
	initializeDatabase
};