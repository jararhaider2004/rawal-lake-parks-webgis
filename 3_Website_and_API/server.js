require("dotenv").config();
const express = require("express");
const { Pool } = require("pg");

const app = express();

const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD
});

app.use(express.static("public"));

app.get("/api/parks", async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT id, name, category, area, details,
                   ST_Y(geom) AS latitude, ST_X(geom) AS longitude,
                   ST_AsGeoJSON(geom)::json AS geometry
            FROM rawal_parks
            ORDER BY id
        `);

        const features = result.rows.map(row => ({
            type: "Feature",
            geometry: row.geometry,
            properties: {
                id: row.id,
                name: row.name,
                category: row.category,
                area: row.area,
                details: row.details,
                latitude: row.latitude,
                longitude: row.longitude
            }
        }));

        res.json({ type: "FeatureCollection", features: features });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(process.env.PORT, () => {
    console.log("Server running at http://localhost:" + process.env.PORT);
});
