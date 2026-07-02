#include <DFRobot_MICS.h>
#include <WiFi.h>
#include <HTTPClient.h>
#include <time.h>

#define CALIBRATION_TIME 2

// WiFi credentials
const char *ssid = "VXP";
const char *password = "andry123";

// NTP Server
const char *ntpServer = "pool.ntp.org";

// HTTP Server endpoint
const char *serverUrl = "http://10.174.198.142:8090/api/save";

// Pin Configurations
const int vibrationPin = 35;
const int coPin = 36;
const int coPowerPin = 25;

DFRobot_MICS_ADC mics(coPin, coPowerPin);

// Timing Variables
unsigned long lastReadTime = 0;
const unsigned long readInterval = 1000; // Send payload every 1 second

// Vibration data averaging structures
const int vibrationSamples = 100; // 100 samples over 1 second
int vibrationBuffer[vibrationSamples];
int vibrationIndex = 0;
unsigned long lastVibrationSample = 0;
const unsigned long vibrationSampleInterval = 10; // Sample every 10ms

void setup()
{
  Serial.begin(9600);
  while (!Serial)
    ;

  analogReadResolution(10);

  // Initialize Gas Sensor
  while (!mics.begin())
  {
    Serial.println("NO Deivces !");
    delay(1000);
  }
  Serial.println("Device connected successfully !");

  uint8_t mode = mics.getPowerState();
  if (mode == SLEEP_MODE)
  {
    mics.wakeUpMode();
  }

  while (!mics.warmUpTime(CALIBRATION_TIME))
  {
    Serial.println("Please wait until the warm-up time is over!");
    delay(1000);
  }

  // Initialize vibration buffer
  for (int i = 0; i < vibrationSamples; i++)
  {
    vibrationBuffer[i] = 0;
  }

  // Connect to WiFi
  Serial.println();
  Serial.print("Connecting to WiFi");
  WiFi.begin(ssid, password);

  while (WiFi.status() != WL_CONNECTED)
  {
    delay(500);
    Serial.print(".");
  }

  Serial.println("\nWiFi connected!");
  Serial.print("IP address: ");
  Serial.println(WiFi.localIP());

  // Initialize NTP time sync
  configTime(0, 0, ntpServer);
  Serial.println("Waiting for NTP time sync...");

  struct tm timeinfo;
  int retries = 0;
  while (!getLocalTime(&timeinfo) && retries < 10)
  {
    delay(500);
    Serial.print(".");
    retries++;
  }

  if (retries < 10)
  {
    Serial.println("Time synchronized!");
  }
  else
  {
    Serial.println("Failed to sync time, will use fallback timestamp.");
  }
}

void loop()
{
  unsigned long currentTime = millis();

  if (currentTime - lastVibrationSample >= vibrationSampleInterval)
  {
    lastVibrationSample = currentTime;

    int vibrationRaw = analogRead(vibrationPin);
    int vibrationValue = 1023 - vibrationRaw; // Inverted: 0 = still, 1023 = max shock

    vibrationBuffer[vibrationIndex] = vibrationValue;
    vibrationIndex = (vibrationIndex + 1) % vibrationSamples;
  }

  if (currentTime - lastReadTime >= readInterval)
  {
    lastReadTime = currentTime;

    // Compute the 1-second rolling average for vibration
    long vibrationSum = 0;
    for (int i = 0; i < vibrationSamples; i++)
    {
      vibrationSum += vibrationBuffer[i];
    }

    int vibrationAvg = vibrationSum / vibrationSamples;
    int co = analogRead(coPin);

    Serial.print("Vibration Avg: ");
    Serial.print(vibrationAvg);
    Serial.print(" | CO: ");
    Serial.println(co);

    // Ship JSON Payload to Endpoint
    // if (WiFi.status() == WL_CONNECTED)
    // {
    //   HTTPClient http;

    //   time_t now;
    //   time(&now);
    //   unsigned long timestamp = (unsigned long)now;

    //   http.begin(serverUrl);
    //   http.addHeader("Content-Type", "application/json");

    //   String jsonPayload = "{\"vibration\":" + String(vibrationAvg) +
    //                        ",\"co\":" + String(co) +
    //                        ",\"timestamp\":" + String(timestamp) + "}";

    //   int httpResponseCode = http.POST(jsonPayload);
    //   if (httpResponseCode < 0)
    //   {
    //     Serial.print(" | Error: ");
    //     Serial.println(http.errorToString(httpResponseCode));
    //   }
    //   else
    //   {
    //     Serial.print(" | Response Code: ");
    //     Serial.println(httpResponseCode);
    //   }
    //   http.end();
    // }
  }
}
