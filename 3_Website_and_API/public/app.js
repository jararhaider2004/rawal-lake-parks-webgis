const map = L.map("map", { zoomControl: false }).setView([33.705, 73.115], 13);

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
    "Park": "#30d158",
    "Picnic Spot": "#0a84ff",
    "Recreation": "#ff9f0a",
    "Service": "#bf5af2"
};

const icons = {
    "Park": "&#127795;",
    "Picnic Spot": "&#129530;",
    "Recreation": "&#127905;",
    "Service": "&#128652;"
};

const layers = {};
for (const type in colors) {
    layers[type] = L.layerGroup().addTo(map);
}

L.control.layers({ "Dark Map": dark, "Street Map": streets, "Satellite": satellite }, layers, { position: "topright" }).addTo(map);
L.control.zoom({ position: "topright" }).addTo(map);

const home = L.control({ position: "topright" });
home.onAdd = function () {
    const btn = L.DomUtil.create("button", "home-btn");
    btn.innerHTML = "&#8962;";
    btn.title = "Show all places";
    btn.onclick = () => showAll();
    return btn;
};
home.addTo(map);

L.control.scale({ position: "bottomright" }).addTo(map);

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

let allBounds;
const places = [];
const counts = {};

function panelSpace() {
    return window.innerWidth > 800 ? [410, 40] : [30, 30];
}

function showAll() {
    map.fitBounds(allBounds, { paddingTopLeft: panelSpace(), paddingBottomRight: [70, 40] });
}

function makeIcon(type) {
    return L.divIcon({
        className: "",
        html: `<div class="marker" style="--c:${colors[type]}">${icons[type]}</div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
        popupAnchor: [0, -16]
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

            const marker = L.marker([lat, lng], { icon: makeIcon(p.category) });

            marker.bindPopup(`
                <span class="tag" style="--c:${color}">${p.category}</span>
                <h3>${p.name}</h3>
                <table class="pop-table">
                    <tr><td>Area</td><td>${p.area}</td></tr>
                    <tr><td>Details</td><td>${p.details}</td></tr>
                    <tr><td>Lat, Long</td><td>${p.latitude.toFixed(4)}, ${p.longitude.toFixed(4)}</td></tr>
                </table>
            `);
            marker.bindTooltip(p.name, { direction: "top", offset: [0, -16] });

            marker.addTo(layers[p.category]);
            places.push({ p: p, color: color, marker: marker });
            allBounds.extend([lat, lng]);
            counts[p.category] = (counts[p.category] || 0) + 1;
        });

        showAll();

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
            } else {
                map.addLayer(layers[type]);
            }
            updateChips();
        };
        box.appendChild(chip);
    }
    map.on("overlayadd overlayremove", updateChips);
}

function updateChips() {
    document.querySelectorAll(".chip").forEach((chip, i) => {
        chip.classList.toggle("on", map.hasLayer(layers[Object.keys(colors)[i]]));
    });
    showList();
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
            li.innerHTML = `<span class="icon" style="--c:${x.color}">${icons[x.p.category]}</span><div>${x.p.name}<small>${x.p.category} &middot; ${x.p.area}</small></div>`;
            li.onclick = () => {
                map.flyTo(x.marker.getLatLng(), 15, { duration: 1.2 });
                setTimeout(() => x.marker.openPopup(), 1250);
            };
            list.appendChild(li);
        });
    if (!list.children.length) {
        list.innerHTML = `<li style="cursor:default;color:#a1a1a6">No place found</li>`;
    }
}

document.getElementById("search").addEventListener("input", showList);
