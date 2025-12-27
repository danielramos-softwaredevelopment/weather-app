<?php
ini_set('display_errors', 0);
ini_set('display_startup_errors', 0);
error_reporting(0);

header("Content-Type: application/json");

include 'config.php';

$city = $_GET['city'] ?? null;
$isZip = $city && preg_match('/^\d{5}$/', $city);
$lat = $_GET['lat'] ?? null;
$lon = $_GET['lon'] ?? null;
$forecast = true;

if (!$city && (!$lat || !$lon)) {
    echo json_encode(['error' => 'Please provide a city or coordinates.']);
    exit;
}

/*  =====   CURRENT WEATHER =====   */
if ($city) {

    // ZIP code (US only)
    if ($isZip) {
        $url = "https://api.openweathermap.org/data/2.5/weather?"
             . "zip={$city},US&appid={$apiKey}&units=imperial";

    // City, State (Austin, TX)
    } elseif (strpos($city, ',') !== false) {
        $url = "https://api.openweathermap.org/data/2.5/weather?q="
             . urlencode($city . ',US')
             . "&appid={$apiKey}&units=imperial";

    // City only
    } else {
        $url = "https://api.openweathermap.org/data/2.5/weather?q="
             . urlencode($city)
             . "&appid={$apiKey}&units=imperial";
    }

}
// Geolocation search
elseif ($lat && $lon) {
    $url = "https://api.openweathermap.org/data/2.5/weather?"
         . "lat={$lat}&lon={$lon}&appid={$apiKey}&units=imperial";
}


$response = file_get_contents($url);

if ($response === false) {
    echo json_encode([
       'error' => true,
       'message' => 'Unable to fetch weather data.'
    ]);
    exit;
}

$apiData = json_decode($response, true);

if ($apiData === null) {
    echo json_encode([
        'error' => true,
        'message' => 'Unexpected response from weather API.'
    ]);
    exit;
}

if (!isset($apiData['main']) || (isset($apiData['cod']) && (int)$apiData['cod'] !== 200)) {
    echo json_encode([
        'error' => true,
        'message' => $apiData['message'] ?? 'Weather API error'
    ]);
    exit;
}


/*  =====   CLEAN RESPONSE  =====   */

$responseData = [
    'city' => $apiData['name'],
    'temp' => $apiData['main']['temp'],
    'description' => $apiData['weather'][0]['description'],
    'icon' => $apiData['weather'][0]['icon'],
    'coord' => $apiData['coord']
];

/*  =====   5 DAY FORECAST  =====   */

if ($forecast) {
    $lat = $apiData['coord']['lat'];
    $lon = $apiData['coord']['lon'];

    $url = "https://api.openweathermap.org/data/2.5/forecast?"
        . "lat=$lat&lon=$lon&appid=$apiKey&units=imperial";

    $forecastResponse = file_get_contents($url);


    if ($forecastResponse !== false) {
        $forecastData = json_decode($forecastResponse, true);

        $forecastList = [];

        foreach ($forecastData['list'] as $time) {
            if (strpos($time['dt_txt'], '12:00:00') !== false) {
                $forecastList[] = $time;
            }
        }
    }
    $responseData['forecast'] = $forecastList;
}

echo json_encode($responseData);


?>