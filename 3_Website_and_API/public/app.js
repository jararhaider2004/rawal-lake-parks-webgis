const map = L.map("map").setView([33.705, 73.115], 13);

const streets = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors"
}).addTo(map);

const satellite = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
    attribution: "Tiles &copy; Esri"
});

const colors = {
    "Park": "#2e8b57",
    "Picnic Spot": "#1f78b4",
    "Recreation": "#e67e22",
    "Service": "#8e44ad"
};

const layers = {};
for (const type in colors) {
    layers[type] = L.layerGroup().addTo(map);
}

L.control.layers({ "Street Map": streets, "Satellite": satellite }, layers).addTo(map);
L.control.scale().addTo(map);

const legend = L.control({ position: "bottomright" });
legend.onAdd = function () {
    const div = L.DomUtil.create("div", "legend");
    div.innerHTML = "<h4>Legend</h4>";
    for (const type in colors) {
        div.innerHTML += `<div><span class="dot" style="background:${colors[type]}"></span>${type}</div>`;
    }
    return div;
};
legend.addTo(map);

const home = L.control({ position: "topleft" });
home.onAdd = function () {
    const btn = L.DomUtil.create("button", "home-btn");
    btn.innerHTML = "&#8962;";
    btn.title = "Show all places";
    btn.onclick = () => map.fitBounds(allBounds, { padding: [30, 30] });
    return btn;
};
home.addTo(map);

let allBounds;
const markers = [];

fetch("/api/parks")
    .catch(() => null)
    .then(res => res && res.ok ? res : fetch("rawal_parks.geojson"))
    .then(res => res.json())
    .then(data => {
        const counts = {};
        allBounds = L.latLngBounds([]);

        data.features.forEach(f => {
            const p = f.properties;
            const [lng, lat] = f.geometry.coordinates;

            const marker = L.circleMarker([lat, lng], {
                radius: 9,
                color: "#222",
                weight: 1,
                fillColor: colors[p.category],
                fillOpacity: 0.9
            });

            marker.bindPopup(`
                <h3>${p.name}</h3>
                <table>
                    <tr><td>Type</td><td>${p.category}</td></tr>
                    <tr><td>Area</td><td>${p.area}</td></tr>
                    <tr><td>Details</td><td>${p.details}</td></tr>
                    <tr><td>Lat, Long</td><td>${p.latitude.toFixed(4)}, ${p.longitude.toFixed(4)}</td></tr>
                </table>
            `);
            marker.bindTooltip(p.name);

            marker.addTo(layers[p.category]);
            markers.push({ name: p.name, category: p.category, marker: marker });
            allBounds.extend([lat, lng]);
            counts[p.category] = (counts[p.category] || 0) + 1;
        });

        map.fitBounds(allBounds, { padding: [30, 30] });

        document.getElementById("total").textContent = data.features.length;
        document.getElementById("counts").innerHTML = Object.keys(colors)
            .map(type => `<li><span class="dot" style="background:${colors[type]}"></span>${type}: ${counts[type] || 0}</li>`)
            .join("");

        showList("");
    });

function showList(text) {
    const list = document.getElementById("list");
    list.innerHTML = "";
    markers
        .filter(m => m.name.toLowerCase().includes(text.toLowerCase()))
        .forEach(m => {
            const li = document.createElement("li");
            li.className = "place";
            li.innerHTML = `<span class="dot" style="background:${colors[m.category]}"></span>${m.name}`;
            li.onclick = () => {
                map.setView(m.marker.getLatLng(), 16);
                m.marker.openPopup();
            };
            list.appendChild(li);
        });
}

document.getElementById("search").addEventListener("input", e => showList(e.target.value));
