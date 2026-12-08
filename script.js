var map;
var currentQuestion = 0;
var correctCount = 0;
var startTime;
var timerInterval;
var answerRectangles = [];
var hintCircle = null;
var hintsUsed = 0;

// Center of the quiz area on the CSUN campus
var csunCenter = { lat: 34.2380, lng: -118.5290 };

// Each location has a name and the rectangle that covers the building.
// Cypress Hall is required, so it's in every game.
var requiredLocation = {
  name: "Cypress Hall",
  bounds: { north: 34.236732, south: 34.236004, east: -118.529193, west: -118.530094 }
};

// Extra credit: pool of other buildings on the map. Each game picks 4 at random.
var locationPool = [
  {
    name: "University Library",
    bounds: { north: 34.240439, south: 34.239641, east: -118.528624, west: -118.530019 }
  },
  {
    name: "Sierra Hall",
    bounds: { north: 34.238559, south: 34.238098, east: -118.529987, west: -118.531489 }
  },
  {
    name: "Live Oak Hall",
    bounds: { north: 34.238399, south: 34.238160, east: -118.527605, west: -118.528807 }
  },
  {
    name: "University Student Union",
    bounds: { north: 34.240661, south: 34.239836, east: -118.525299, west: -118.526747 }
  },
  {
    name: "Bayramian Hall",
    bounds: { north: 34.240705, south: 34.239920, east: -118.530143, west: -118.531452 }
  },
  {
    name: "Sierra Tower",
    bounds: { north: 34.239108, south: 34.238452, east: -118.530127, west: -118.530288 }
  },
  {
    name: "Sequoia Hall",
    bounds: { north: 34.240794, south: 34.240151, east: -118.527605, west: -118.528436 }
  },
  {
    name: "Citrus Hall",
    bounds: { north: 34.239139, south: 34.238931, east: -118.527605, west: -118.528560 }
  },
  {
    name: "Chaparral Hall",
    bounds: { north: 34.238598, south: 34.237912, east: -118.526720, west: -118.527240 }
  },
  {
    name: "Addie Klotz Student Health Center",
    bounds: { north: 34.238408, south: 34.238124, east: -118.525995, west: -118.526655 }
  },
  {
    name: "Kurland Lecture Hall",
    bounds: { north: 34.236670, south: 34.236470, east: -118.527540, west: -118.528372 }
  },
  {
    name: "The Soraya",
    bounds: { north: 34.236337, south: 34.235796, east: -118.527562, west: -118.528774 }
  },
  {
    name: "Santa Susana Hall",
    bounds: { north: 34.237876, south: 34.237371, east: -118.529161, west: -118.529419 }
  }
];

// This game's 5 questions (filled in by pickLocations)
var locations = [];

// Extra credit: shuffle an array into a random order (Fisher-Yates shuffle)
function shuffle(array) {
  for (var i = array.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var temp = array[i];
    array[i] = array[j];
    array[j] = temp;
  }
  return array;
}

// Extra credit: pick this game's questions - Cypress Hall plus 4 random
// buildings from the pool, all in a random order
function pickLocations() {
  var randomPicks = shuffle(locationPool.slice()).slice(0, 4);
  randomPicks.push(requiredLocation);
  locations = shuffle(randomPicks);
}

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

  // Double clicking the map answers the current question
  map.addListener("dblclick", checkAnswer);

  // Pick the questions, ask the first one, show the saved high score, and start the timer
  pickLocations();
  askQuestion();
  displayHighScore();
  startTimer();
}

// Show the next location the user needs to find
function askQuestion() {
  $('<p class="question">Where is ' + locations[currentQuestion].name + '?</p>').hide().appendTo("#quiz-log").fadeIn(500);
}

// Check if the double click landed inside the current location's rectangle
function checkAnswer(event) {
  // Ignore double clicks after the quiz is over
  if (currentQuestion >= locations.length) {
    return;
  }

  // Remove the hint circle (if one was shown) once the user answers
  clearHint();

  var location = locations[currentQuestion];
  var correctArea = new google.maps.LatLngBounds(
    { lat: location.bounds.south, lng: location.bounds.west },
    { lat: location.bounds.north, lng: location.bounds.east }
  );
  var rectangleColor;

  if (correctArea.contains(event.latLng)) {
    correctCount++;
    rectangleColor = "#2E7D32";
    $('<p class="correct">Your answer is correct!</p>').hide().appendTo("#quiz-log").fadeIn(500);
  } else {
    rectangleColor = "#D32F2F";
    $('<p class="wrong">Sorry, wrong location.</p>').hide().appendTo("#quiz-log").fadeIn(500);
  }

  // Show the correct location area in green (right) or red (wrong), then blink it
  var answerRectangle = new google.maps.Rectangle({
    map: map,
    bounds: location.bounds,
    strokeColor: rectangleColor,
    strokeWeight: 2,
    fillColor: rectangleColor,
    fillOpacity: 0.35
  });
  flashRectangle(answerRectangle);
  answerRectangles.push(answerRectangle);

  // Move to the next question, or end the game after the last one
  currentQuestion++;
  if (currentQuestion < locations.length) {
    askQuestion();
    $("#hint-button").prop("disabled", false);
  } else {
    // Stop the timer and show the final time and score
    clearInterval(timerInterval);
    var finalTime = Number(getElapsedSeconds());
    $("#timer").html("Time: " + finalTime + " seconds");
    $("#hint-button").hide();
    $("#final-score").html(correctCount + " Correct, " + (locations.length - correctCount) + " Incorrect");
    $("#final-score").append('<p class="hints-used">Hints used: ' + hintsUsed + '</p>');
    checkHighScore(correctCount, finalTime);
    $("#play-again").fadeIn(500);
  }
}

// Start the game timer (updates every tenth of a second)
function startTimer() {
  startTime = Date.now();
  timerInterval = setInterval(function () {
    $("#timer").html("Time: " + getElapsedSeconds() + " seconds");
  }, 100);
}

// Seconds since the timer started, rounded to one decimal place
function getElapsedSeconds() {
  return ((Date.now() - startTime) / 1000).toFixed(1);
}

// Get the saved high score from localStorage (null if there isn't one yet)
function getHighScore() {
  var savedScore = localStorage.getItem("mapQuizHighScore");
  if (savedScore === null) {
    return null;
  }
  return JSON.parse(savedScore);
}

// Show the high score on the page
function displayHighScore() {
  var highScore = getHighScore();
  if (highScore === null) {
    $("#high-score").html("Best score: none yet");
  } else {
    $("#high-score").html("Best score: " + highScore.correct + "/5 in " + highScore.time + " seconds");
  }
}

// Save a new high score if this game beat it (more correct, or same correct but faster)
function checkHighScore(correct, time) {
  var highScore = getHighScore();
  if (highScore === null || correct > highScore.correct || (correct === highScore.correct && time < highScore.time)) {
    localStorage.setItem("mapQuizHighScore", JSON.stringify({ correct: correct, time: time }));
    $("#final-score").append('<p class="new-best">New high score!</p>');
  }
  displayHighScore();
}

// Animation: make a rectangle blink 3 times so it stands out
function flashRectangle(rectangle) {
  var flashes = 0;
  var flashInterval = setInterval(function () {
    rectangle.setVisible(!rectangle.getVisible());
    flashes++;
    if (flashes === 6) {
      clearInterval(flashInterval);
    }
  }, 200);
}

// Reset everything and start a new game
function playAgain() {
  // Remove the rectangles from the last game
  for (var i = 0; i < answerRectangles.length; i++) {
    answerRectangles[i].setMap(null);
  }
  answerRectangles = [];

  // Remove any hint and turn the Hint button back on
  clearHint();
  hintsUsed = 0;
  $("#hint-button").prop("disabled", false).show();

  // Reset the score, the quiz log, and the timer
  currentQuestion = 0;
  correctCount = 0;
  $("#quiz-log").empty();
  $("#final-score").empty();
  $("#play-again").hide();
  $("#timer").html("Time: 0.0 seconds");

  // Start the new game with a new random set of questions
  pickLocations();
  askQuestion();
  startTimer();
}

// Clicking Play Again starts a new game
$("#play-again").click(playAgain);

// Extra credit: show a yellow circle around the area the current building is in.
// Costs 5 seconds and can be used once per question.
function showHint() {
  // Don't give a hint before the game starts or after it ends
  if (locations.length === 0 || currentQuestion >= locations.length) {
    return;
  }

  var location = locations[currentQuestion];
  var centerLat = (location.bounds.north + location.bounds.south) / 2;
  var centerLng = (location.bounds.east + location.bounds.west) / 2;

  // Shift the circle up to 50 meters in a random direction so the building isn't always in the middle
  // (about 111,000 meters per degree of latitude and 92,000 per degree of longitude at CSUN)
  var offsetLat = (Math.random() * 100 - 50) / 111000;
  var offsetLng = (Math.random() * 100 - 50) / 92000;

  hintCircle = new google.maps.Circle({
    map: map,
    center: { lat: centerLat + offsetLat, lng: centerLng + offsetLng },
    radius: 100,
    strokeColor: "#F9A825",
    strokeWeight: 2,
    fillColor: "#FDD835",
    fillOpacity: 0.25,
    clickable: false
  });

  // 5 second penalty: moving the start time back makes the timer jump ahead
  startTime -= 5000;
  hintsUsed++;
  $("#hint-button").prop("disabled", true);
}

// Remove the hint circle from the map
function clearHint() {
  if (hintCircle !== null) {
    hintCircle.setMap(null);
    hintCircle = null;
  }
}

// Clicking the Hint button shows a hint
$("#hint-button").click(showHint);
