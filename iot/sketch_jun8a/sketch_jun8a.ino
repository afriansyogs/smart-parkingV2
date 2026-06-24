#include <LiquidCrystal_I2C.h>
#include <ESP32Servo.h>

const int servoPin = 13;
const int servoOutPin = 5;
const int buttonPin = 33;
const int irGatePin = 27;
const int irGateOutPin = 34;

const int angleClose = 0;
const int angleOpen = 90;

// config servo out 360 
const int kecepatanBuka = 180;
const int kecepatanTutup = 0;
const int servoBerhenti = 90;
const int delayRotasi90 = 125;

const int jumlahSlot = 3;
bool mobilSedangLewat = false;
int slotTersedia = jumlahSlot;

bool gerbangTerbuka = false;     
bool gerbangOutTerbuka = false;  

const int irSlotPins[jumlahSlot] = {18, 19, 23};
const int ledHijauPins[jumlahSlot] = {17, 14, 25};
const int ledMerahPins[jumlahSlot] = {4, 32, 26};

Servo gateServo;
Servo gateServoOut;
LiquidCrystal_I2C lcd(0x27, 16, 2); 

void setGate(int angle) {
  gateServo.write(angle);
  delay(1000);
  gerbangTerbuka = (angle == angleOpen);
}

void setGateOut(bool buka) {
  if (buka) {
    gateServoOut.write(kecepatanBuka);
    delay(delayRotasi90);
    gateServoOut.write(servoBerhenti);
  } else {
    gateServoOut.write(kecepatanTutup);
    delay(delayRotasi90);
    gateServoOut.write(servoBerhenti);
  }
}

void setup() {
  Serial.begin(115200);
  Serial.setTimeout(10);

  for (int i = 0; i < jumlahSlot; i++) {
    pinMode(irSlotPins[i], INPUT);
    pinMode(ledHijauPins[i], OUTPUT);
    pinMode(ledMerahPins[i], OUTPUT);
  }

  gateServo.attach(servoPin);
  setGate(angleClose);

  gateServoOut.attach(servoOutPin);
  gateServoOut.write(servoBerhenti); 
  
  pinMode(buttonPin, INPUT_PULLUP);
  pinMode(irGatePin, INPUT); 
  pinMode(irGateOutPin, INPUT);

  lcd.init();
  lcd.backlight(); 
  lcd.setCursor(0, 0);
  lcd.print("Sistem Parkir");

  pinMode(25, OUTPUT);
  pinMode(26, OUTPUT);

  delay(2000);
}

void loop() {
  int hitungKosong = 0;
  int slotKosong[3];
  int jumlahSlotKosong = 0; 

  for (int i = 0; i < jumlahSlot; i++) {
    int statusIR = digitalRead(irSlotPins[i]);

    if (statusIR == LOW) { 
      digitalWrite(ledHijauPins[i], LOW);
      digitalWrite(ledMerahPins[i], HIGH);
    } else {
      digitalWrite(ledHijauPins[i], HIGH);
      digitalWrite(ledMerahPins[i], LOW);
      hitungKosong++;
      
      slotKosong[jumlahSlotKosong] = i + 1;  
      jumlahSlotKosong++;
    }
  }
  
  slotTersedia = hitungKosong;

  Serial.print("[");
  for (int i = 0; i < jumlahSlotKosong; i++) {
    Serial.print(slotKosong[i]);
    if (i < jumlahSlotKosong - 1) Serial.print(",");
  }
  Serial.println("]");

  if (digitalRead(buttonPin) == LOW && !gerbangTerbuka) {
    setGate(angleOpen);
    Serial.println("{\"button\":1}");
    delay(500);
  }
  
  int statusIRGate = digitalRead(irGatePin);
  if(statusIRGate == LOW && gerbangTerbuka) {
    setGate(angleClose); 
  }

  int statusIROut = digitalRead(irGateOutPin);
  
  if (gerbangOutTerbuka) {
    if (statusIROut == LOW) {
      mobilSedangLewat = true; 
    } 
    else if (statusIROut == HIGH && mobilSedangLewat) {
      setGateOut(false);
      gerbangOutTerbuka = false;
      mobilSedangLewat = false; 
    }
  }

  if (Serial.available() > 0) {
    String dataInput = Serial.readString();
    dataInput.trim();

    Serial.print("[DEBUG] Saya menerima: ");
    Serial.println(dataInput);

    if (dataInput.indexOf("\"gate_out\":1") >= 0 || dataInput.indexOf("\"pay\":1") >= 0) {
      if (!gerbangOutTerbuka) { 
        setGateOut(true);
        gerbangOutTerbuka = true;
      }
    }
  }

  lcd.clear();
  lcd.setCursor(0, 0);
  if (gerbangTerbuka) {
    lcd.print("HATI-HATI!");
    lcd.setCursor(0, 1);
    lcd.print(mobilSedangLewat ? "Mobil Lewat..." : "Silakan Masuk");
  } else {
    lcd.print("PARKIR: ");
    lcd.print(slotTersedia > 0 ? "TERSEDIA" : "PENUH");
    lcd.setCursor(0, 1);
    lcd.print("Sisa Slot: ");
    lcd.print(slotTersedia);
    lcd.print("/" + String(jumlahSlot) + "    ");
  }
  
  delay(200); 
}