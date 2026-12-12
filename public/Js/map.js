(() => {
    const mapContainer = document.getElementById("map");
    if (!mapContainer) return;

    if (mapContainer.dataset.mapInitialized === "true") return;
    mapContainer.dataset.mapInitialized = "true";

    const renderMessage = (message) => {
        mapContainer.replaceChildren();
        const wrapper = document.createElement("div");
        wrapper.className = "d-flex align-items-center justify-content-center h-100 bg-light text-muted small p-3 text-center";
        wrapper.textContent = message;
        mapContainer.appendChild(wrapper);
    };

    if (typeof mapboxgl === "undefined") {
        renderMessage("Map library failed to load. Check Mapbox script in boilerplate.ejs.");
        return;
    }

    const token = (mapContainer.dataset.mapToken || "").trim();
    if (!token) {
        renderMessage("Map token missing. Set MAP_TOKEN in .env and res.locals.mapToken in App.js.");
        return;
    }

    const title = (mapContainer.dataset.listingTitle || "StayNest Property").trim();
    const locationText = (mapContainer.dataset.listingLocation || "").trim();

    let coordinates = [-71.06776, 42.35816];
    try {
        const parsed = JSON.parse(mapContainer.dataset.coordinates || "[]");
        const lng = Array.isArray(parsed) ? Number(parsed[0]) : NaN;
        const lat = Array.isArray(parsed) ? Number(parsed[1]) : NaN;

        if (
            Number.isFinite(lng) &&
            Number.isFinite(lat) &&
            lng >= -180 &&
            lng <= 180 &&
            lat >= -90 &&
            lat <= 90
        ) {
            coordinates = [lng, lat];
        }
    } catch (_err) {
        // Keep default coordinates
    }

    mapContainer.replaceChildren();
    mapboxgl.accessToken = token;

    const map = new mapboxgl.Map({
        container: "map",
        style: "mapbox://styles/mapbox/streets-v12",
        center: coordinates,
        zoom: 12
    });

    map.addControl(new mapboxgl.NavigationControl(), "top-right");

    const popupContent = document.createElement("div");

    const badge = document.createElement("div");
    badge.className = "staynest-popup-badge";
    badge.textContent = "StayNest Location";
    popupContent.appendChild(badge);

    const titleEl = document.createElement("div");
    titleEl.className = "staynest-popup-title";
    titleEl.textContent = title;
    popupContent.appendChild(titleEl);

    if (locationText) {
        const locEl = document.createElement("div");
        locEl.className = "staynest-popup-location";
        locEl.textContent = locationText;
        popupContent.appendChild(locEl);
    }

    const popup = new mapboxgl.Popup({
        offset: 28,
        closeButton: true,
        closeOnClick: false,
        className: "staynest-popup"
    }).setDOMContent(popupContent);

    const marker = new mapboxgl.Marker({ color: "#dc3545" })
        .setLngLat(coordinates)
        .setPopup(popup)
        .addTo(map);

    marker.togglePopup();
})();