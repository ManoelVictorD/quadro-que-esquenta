#include <Arduino.h>
// Quadro que esquenta: le corrente (sensor ACS712 no pino 34) e temperatura
// (NTC no pino 35), acende LED de atencao a 80% e LED de risco a 100% ou 70C.
// Sem bancada HIL nesta passada: roteiro de ligacao em docs/ligacao.md.
const int PINO_CORRENTE=34, PINO_TEMP=35, LED_ATENCAO=25, LED_RISCO=26;
const float LIMITE_A=63.0f;
float lerCorrente(){ int bruto=analogRead(PINO_CORRENTE); return fabsf((bruto-2048)/2048.0f*30.0f); }
float lerTemperatura(){ int bruto=analogRead(PINO_TEMP); return bruto/4095.0f*100.0f; }
void setup(){ Serial.begin(115200); pinMode(LED_ATENCAO,OUTPUT); pinMode(LED_RISCO,OUTPUT); }
void loop(){ float a=lerCorrente(); float t=lerTemperatura(); float uso=a/LIMITE_A;
 digitalWrite(LED_RISCO,(uso>=1.0f||t>=70.0f)?HIGH:LOW);
 digitalWrite(LED_ATENCAO,(uso>=0.8f||t>=55.0f)?HIGH:LOW);
 Serial.printf("corrente=%.1fA uso=%.0f%% temp=%.1fC\n",a,uso*100,t); delay(1000); }
