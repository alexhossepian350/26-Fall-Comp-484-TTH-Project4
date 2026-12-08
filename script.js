var map;

// Center of the quiz area on the CSUN campus
var csunCenter = { lat: 34.2390, lng: -118.5290 };

// Create the map once the Google Maps API has loaded
function initMap() {
  map = new google.maps.Map(document.getElementById("map"), {
    center: csunCenter,
    zoom: 17,

    // Turn off all panning and zooming
    disableDefaultUI: true,
    gestureHandling: "none",
    disableDoubleClickZoom: true,
    keyboardShortcuts: false,
    clickableIcons: false,

    // Hide building and street names so the answers aren't given away
    styles: [{ elementType: "labels", stylers: [{ visibility: "off" }] }]
  });

  // Temporary helper for Step 2: double click logs the lat/lng in the Console
  map.addListener("dblclick", function (event) {
    console.log(event.latLng.lat().toFixed(6) + ", " + event.latLng.lng().toFixed(6));
  });
}
