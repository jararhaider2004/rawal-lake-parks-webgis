CREATE EXTENSION IF NOT EXISTS postgis;

DROP TABLE IF EXISTS rawal_parks;

CREATE TABLE rawal_parks (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100),
    category VARCHAR(50),
    area VARCHAR(50),
    details TEXT,
    geom GEOMETRY(Point, 4326)
);

INSERT INTO rawal_parks (name, category, area, details, geom) VALUES

('Lake View Park', 'Park', 'Rawal Lake (north bank)', 'Biggest park on Rawal Lake with lawns walking tracks and picnic spots', ST_SetSRID(ST_MakePoint(73.12981, 33.71642), 4326)),
('Lake View Park (Dam Side)', 'Park', 'Rawal Dam', 'Green area near the dam with a view of the lake', ST_SetSRID(ST_MakePoint(73.12152, 33.69248), 4326)),
('Ankara Park', 'Park', 'Rawal Chowk', 'Park near Rawal Chowk on Rawal Dam Road', ST_SetSRID(ST_MakePoint(73.11301, 33.69400), 4326)),
('Sukh Chayn Park', 'Park', 'Diplomatic Enclave', 'Small public park near Serena Hotel', ST_SetSRID(ST_MakePoint(73.10032, 33.71360), 4326)),
('Rose and Jasmine Garden', 'Park', 'Shakarparian', 'Flower garden with rose and jasmine beds near Shakarparian', ST_SetSRID(ST_MakePoint(73.08840, 33.70164), 4326)),
('Shakarparian Park', 'Park', 'Shakarparian', 'Hill park with forest trails and view points of Islamabad', ST_SetSRID(ST_MakePoint(73.08846, 33.68997), 4326)),
('Public Park Lake View Area', 'Park', 'Lake View Park', 'Open green park inside the Lake View Park area', ST_SetSRID(ST_MakePoint(73.12959, 33.71037), 4326)),
('Public Park Bani Gala Road', 'Park', 'Bani Gala', 'Park on the eastern side of the lake near Bani Gala Road', ST_SetSRID(ST_MakePoint(73.14087, 33.67390), 4326)),
('Rawal Dam Spillway View Point', 'Picnic Spot', 'Rawal Dam', 'Place to see the dam spillway and the lake', ST_SetSRID(ST_MakePoint(73.12290, 33.69373), 4326)),
('Rawal Lake Access Point', 'Picnic Spot', 'Rawal Lake (south)', 'Open lake front used by families for picnics', ST_SetSRID(ST_MakePoint(73.13364, 33.69436), 4326)),
('Islamabad Sailing Club', 'Picnic Spot', 'Rawal Lake (west bank)', 'Boating and sailing on the lake with a small cafe', ST_SetSRID(ST_MakePoint(73.12667, 33.71003), 4326)),
('Lake View Park Amusement Area', 'Recreation', 'Lake View Park', 'Rides and games for children inside Lake View Park', ST_SetSRID(ST_MakePoint(73.13437, 33.71688), 4326)),
('Go Karting Lake View', 'Recreation', 'Lake View Park', 'Go karting track inside Lake View Park', ST_SetSRID(ST_MakePoint(73.13235, 33.71754), 4326)),
('2F2F Formula Karting', 'Recreation', 'Lake View Park', 'Formula karting track near Lake View Park Road', ST_SetSRID(ST_MakePoint(73.13241, 33.72008), 4326)),
('Paint Ball Arena', 'Recreation', 'Lake View Park', 'Paint ball games area in Lake View Park', ST_SetSRID(ST_MakePoint(73.13064, 33.71838), 4326)),
('Islamabad Swimming Pool', 'Recreation', 'Lake View Park', 'Public swimming pool near the lake', ST_SetSRID(ST_MakePoint(73.12878, 33.71946), 4326)),
('Islamabad Polo Ground', 'Recreation', 'Rawal Lake (west bank)', 'Polo ground close to the lake', ST_SetSRID(ST_MakePoint(73.12518, 33.71272), 4326)),
('Islamabad Club', 'Recreation', 'Murree Road', 'Sports and family club near the lake', ST_SetSRID(ST_MakePoint(73.10598, 33.70543), 4326)),
('Islamabad Golf Club', 'Recreation', 'Murree Road', 'Golf course near Shakarparian and the lake', ST_SetSRID(ST_MakePoint(73.10349, 33.70196), 4326)),
('Lake View Park Green Line Stop', 'Service', 'Lake View Park Road', 'Metro bus stop for visitors coming to Lake View Park', ST_SetSRID(ST_MakePoint(73.13613, 33.72300), 4326));

SELECT category, COUNT(*) FROM rawal_parks GROUP BY category;
