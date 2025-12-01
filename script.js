// ---------------------------
//     YOUR GEOAPIFY API KEY
// ---------------------------
const API_KEY = "519d3e00dfdf4498a5cd9a4483d45b3d";

// ======================================================
//     1. GET USER CURRENT TIMEZONE USING REVERSE GEO
// ======================================================
window.onload = () => {
    if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(successLocation, errorLocation);
    } else {
        alert("Geolocation is not supported on this device.");
    }
};

// When geolocation is retrieved successfully
function successLocation(position) {
    const lat = position.coords.latitude;
    const lon = position.coords.longitude;

    getTimezoneByCoordinates(lat, lon, "current");
}

// When geolocation fails
function errorLocation() {
    alert("Unable to get your location.");
}

// Reverse Geocoding → timezone from coordinates
function getTimezoneByCoordinates(lat, lon, mode) {
    const url = `https://api.geoapify.com/v1/geocode/reverse?lat=${lat}&lon=${lon}&format=json&apiKey=${API_KEY}`;

    fetch(url)
        .then(res => res.json())
        .then(data => {
            if (!data.results || data.results.length === 0) {
                alert("No timezone information found for your location.");
                return;
            }

            const info = data.results[0];

            if (mode === "current") {
                updateCurrentLocationUI(lat, lon, info);
            } else {
                updateAddressLocationUI(lat, lon, info);
            }
        })
        .catch(() => alert("Error fetching timezone information."));
}

// Update UI for current location section
function updateCurrentLocationUI(lat, lon, info) {
    const tz = info.timezone;

    const rows = document.querySelectorAll(".light-box .result-row");

    rows[0].innerHTML = "Name Of Time Zone : " + tz.name;
    rows[1].innerHTML = `<span>Lat: ${lat.toFixed(4)}</span> <span>Long: ${lon.toFixed(4)}</span>`;
    rows[2].innerHTML = "Offset STD: " + tz.offset_STD;
    rows[3].innerHTML = "Offset STD Seconds : " + tz.offset_STD_seconds;
    rows[4].innerHTML = "Offset DST : " + tz.offset_DST;
    rows[5].innerHTML = "Offset DST Seconds: " + tz.offset_DST_seconds;
    rows[6].innerHTML = "Country: " + info.country;
    rows[7].innerHTML = "Postcode: " + (info.postcode || "N/A");
    rows[8].innerHTML = "City: " + (info.city || "N/A");
}

// ======================================================
//     2. GET TIMEZONE USING ADDRESS (FORWARD GEO)
// ======================================================

document.querySelector(".address-form").addEventListener("submit", function (event) {
    event.preventDefault();

    const address = document.querySelector(".address-form input").value.trim();
    const errorMessage = document.getElementById("error-message");
    const resultBox = document.getElementById("address-result");


    errorMessage.style.display = "none";
    resultBox.style.display = "none";

    if (address === "") {
        errorMessage.style.display = "block";
        return;
    }

    getTimezoneByAddress(address);
});

// Forward Geocoding → address to lat/lon + timezone
function getTimezoneByAddress(address) {
    const url = `https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(address)}&format=json&apiKey=${API_KEY}`;

    fetch(url)
        .then(res => res.json())
        .then(data => {
            if (!data.results || data.results.length === 0) {
                alert("Invalid address. Please try again.");
                return;
            }

            const result = data.results[0];

            const lat = result.lat;
            const lon = result.lon;

            // result already contains timezone → no need to call another API
            updateAddressLocationUI(lat, lon, result);
        })
        .catch(() => alert("Error fetching data for the address."));
}

// Update UI for the address section
function updateAddressLocationUI(lat, lon, info) {
    const tz = info.timezone;

    document.getElementById("address-result").style.display = "block";
        
    const rows = document.querySelectorAll(".dark-box .result-row");

    rows[0].innerHTML = "Name Of Time Zone : " + tz.name;
    rows[1].innerHTML = `<span>Lat: ${lat.toFixed(4)}</span> <span>Long: ${lon.toFixed(4)}</span>`;
    rows[2].innerHTML = "Offset STD: " + tz.offset_STD;
    rows[3].innerHTML = "Offset STD Seconds : " + tz.offset_STD_seconds;
    rows[4].innerHTML = "Offset DST : " + tz.offset_DST;
    rows[5].innerHTML = "Offset DST Seconds: " + tz.offset_DST_seconds;
    rows[6].innerHTML = "Country: " + info.country;
    rows[7].innerHTML = "Postcode: " + (info.postcode || "N/A");
    rows[8].innerHTML = "City: " + (info.city || "N/A");
}
