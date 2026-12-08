const map = L.map("map", { zoomControl: true }).setView([33.705, 73.115], 13);

const dark = L.layerGroup([
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}", {
        attribution: "Tiles &copy; Esri", maxNativeZoom: 15, maxZoom: 19
    }),
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}", {
        maxNativeZoom: 15, maxZoom: 19
    })
]).addTo(map);

const streets = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors"
});

const satellite = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
    attribution: "Tiles &copy; Esri"
});

const colors = {
    "Park": "#2ee6a6",
    "Picnic Spot": "#38bdf8",
    "Recreation": "#fb923c",
    "Service": "#c084fc"
};

const layers = {};
for (const type in colors) {
    layers[type] = L.layerGroup().addTo(map);
}

L.control.layers({ "Dark Map": dark, "Street Map": streets, "Satellite": satellite }, layers).addTo(map);
L.control.scale().addTo(map);

const legend = L.control({ position: "bottomright" });
legend.onAdd = function () {
    const div = L.DomUtil.create("div", "legend");
    div.innerHTML = "<h4>Legend</h4>";
    for (const type in colors) {
        div.innerHTML += `<div><span class="dot" style="--c:${colors[type]}"></span>${type}</div>`;
    }
    return div;
};
legend.addTo(map);

const home = L.control({ position: "topleft" });
home.onAdd = function () {
    const btn = L.DomUtil.create("button", "home-btn");
    btn.innerHTML = "&#8962;";
    btn.title = "Show all places";
    btn.onclick = () => {
        map.fitBounds(allBounds, { padding: [40, 40] });
    };
    return btn;
};
home.addTo(map);

let allBounds;
const places = [];
const counts = {};

function makeIcon(color) {
    return L.divIcon({
        className: "",
        html: `<div class="marker" style="--c:${color}"></div>`,
        iconSize: [18, 18],
        iconAnchor: [9, 9],
        popupAnchor: [0, -10]
    });
}

fetch("/api/parks")
    .catch(() => null)
    .then(res => res && res.ok ? res : fetch("rawal_parks.geojson"))
    .then(res => res.json())
    .then(data => {
        allBounds = L.latLngBounds([]);

        data.features.forEach(f => {
            const p = f.properties;
            const [lng, lat] = f.geometry.coordinates;
            const color = colors[p.category];

            const marker = L.marker([lat, lng], { icon: makeIcon(color) });

            marker.bindPopup(`
                <span class="tag" style="--c:${color}">${p.category}</span>
                <h3>${p.name}</h3>
                <table class="pop-table">
                    <tr><td>Area</td><td>${p.area}</td></tr>
                    <tr><td>Details</td><td>${p.details}</td></tr>
                    <tr><td>Lat, Long</td><td>${p.latitude.toFixed(4)}, ${p.longitude.toFixed(4)}</td></tr>
                </table>
            `);
            marker.bindTooltip(p.name, { direction: "top", offset: [0, -10] });

            marker.addTo(layers[p.category]);
            places.push({ p: p, color: color, marker: marker });
            allBounds.extend([lat, lng]);
            counts[p.category] = (counts[p.category] || 0) + 1;
        });

        map.fitBounds(allBounds, { padding: [40, 40] });

        document.getElementById("total").textContent = data.features.length;
        document.getElementById("parks").textContent = counts["Park"] || 0;
        document.getElementById("picnic").textContent = counts["Picnic Spot"] || 0;
        document.getElementById("fun").textContent = counts["Recreation"] || 0;

        makeChips();
        showList();
    });

function makeChips() {
    const box = document.getElementById("chips");
    for (const type in colors) {
        const chip = document.createElement("button");
        chip.className = "chip on";
        chip.style.setProperty("--c", colors[type]);
        chip.innerHTML = `<span class="dot"></span>${type} <b>${counts[type] || 0}</b>`;
        chip.onclick = () => {
            if (map.hasLayer(layers[type])) {
                map.removeLayer(layers[type]);
                chip.classList.remove("on");
            } else {
                map.addLayer(layers[type]);
                chip.classList.add("on");
            }
            showList();
        };
        box.appendChild(chip);
    }
    map.on("overlayadd overlayremove", () => {
        document.querySelectorAll(".chip").forEach((chip, i) => {
            chip.classList.toggle("on", map.hasLayer(layers[Object.keys(colors)[i]]));
        });
        showList();
    });
}

function showList() {
    const text = document.getElementById("search").value.toLowerCase();
    const list = document.getElementById("list");
    list.innerHTML = "";
    places
        .filter(x => map.hasLayer(layers[x.p.category]))
        .filter(x => x.p.name.toLowerCase().includes(text))
        .forEach(x => {
            const li = document.createElement("li");
            li.innerHTML = `<span class="dot" style="--c:${x.color}"></span><div>${x.p.name}<small>${x.p.category} &middot; ${x.p.area}</small></div>`;
            li.onclick = () => {
                map.flyTo(x.marker.getLatLng(), 15, { duration: 1 });
                setTimeout(() => x.marker.openPopup(), 1000);
            };
            list.appendChild(li);
        });
    if (!list.children.length) {
        list.innerHTML = `<li style="cursor:default;color:#8b9bab">No place found</li>`;
    }
}

document.getElementById("search").addEventListener("input", showList);
