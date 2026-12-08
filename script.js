var map;

// Center of the quiz area on the CSUN campus
var csunCenter = { lat: 34.2380, lng: -118.5290 };

// The 5 quiz locations: each has a name and the rectangle that covers the building.
var locations = [
  {
    name: "University Library",
    bounds: { north: 34.240439, south: 34.239641, east: -118.528624, west: -118.530019 }
  },
  {
    name: "Sierra Hall",
    bounds: { north: 34.238559, south: 34.238098, east: -118.529987, west: -118.531489 }
  },
  {
    name: "Cypress Hall",
    bounds: { north: 34.236732, south: 34.236004, east: -118.529193, west: -118.530094 }
  },
  {
    name: "Live Oak Hall",
    bounds: { north: 34.238399, south: 34.238160, east: -118.527605, west: -118.528807 }
  },
  {
    name: "University Student Union",
    bounds: { north: 34.240661, south: 34.239836, east: -118.525299, west: -118.526747 }
  }
];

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

  map.addListener("dblclick", function (event) {
    console.log(event.latLng.lat().toFixed(6) + ", " + event.latLng.lng().toFixed(6));
  });
}
