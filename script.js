var map;
var currentQuestion = 0;
var correctCount = 0;
var startTime;
var timerInterval;
var answerRectangles = [];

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

  // Double clicking the map answers the current question
  map.addListener("dblclick", checkAnswer);

  // Ask the first question, show the saved high score, and start the timer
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
  } else {
    // Stop the timer and show the final time and score
    clearInterval(timerInterval);
    var finalTime = Number(getElapsedSeconds());
    $("#timer").html("Time: " + finalTime + " seconds");
    $("#final-score").html(correctCount + " Correct, " + (locations.length - correctCount) + " Incorrect");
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

  // Reset the score, the quiz log, and the timer
  currentQuestion = 0;
  correctCount = 0;
  $("#quiz-log").empty();
  $("#final-score").empty();
  $("#play-again").hide();
  $("#timer").html("Time: 0.0 seconds");

  // Start the new game
  askQuestion();
  startTimer();
}

// Clicking Play Again starts a new game
$("#play-again").click(playAgain);
