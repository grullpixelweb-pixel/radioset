# 📻 RADIOSET RS-01
### React Native Walkie-Talkie App

Radioset es una aplicación premium de walkie-talkie con una estética de radio militar realista, construida con **Expo** y **Agora SDK**.

---

## 📲 Estado del Proyecto e Instalación

Esta aplicación está optimizada para funcionar de forma independiente en dispositivos móviles sin necesidad de cables ni terminales una vez instalada.

### 🤖 Android (Recomendado)
Android es la plataforma principal para este proyecto debido a su libertad de instalación. 
*   **Instalación:** Ya puedes instalarla directamente usando el archivo APK.
*   **Sin cables:** Una vez instalada, la app funciona sola para siempre.
*   **Descarga:** [Link de tu Build en Expo](https://expo.dev/accounts/zodde/projects/radioset/builds/52ff85e0-c449-48dd-bfcf-d2d69dec86d3)

### 🍎 iPhone (iOS)
Debido a las políticas cerradas de Apple, la instalación en iPhone tiene restricciones importantes:
*   **Licencia de Pago:** Para que una app de iPhone funcione permanentemente (sin cables y sin caducar), Apple exige una suscripción de **$99 USD al año**.
*   **Limitación de Agora:** La app "Expo Go" estándar no soporta Agora (la radio se quedaría en blanco).
*   **Solución Temporal (Gratis):** Se puede instalar con cable usando `npx expo run:ios --device`, pero la app caducará cada 7 días a menos que se renueve la firma con la computadora.

---

## 🔄 Cómo actualizar la App (Wireless)

Si realizas cambios en el código (diseño, colores, lógica) y quieres que se vean en los teléfonos que ya tienen la app instalada:

1. Guarda tus cambios en el código.
2. Ejecuta en tu terminal:
   ```bash
   eas update --branch production --message "Descripción del cambio"
   ```
3. La app en el celular se actualizará sola por WiFi la próxima vez que se abra.

---

## 📡 Configuración de Voz (Agora)

Para que el audio funcione, necesitas tu propia llave de Agora:

1. Ve a **[agora.io](https://www.agora.io/)** y regístrate gratis.
2. Crea un proyecto y copia el **App ID**.
3. Pégalo en `src/constants/config.js`:
   ```js
   export const AGORA_APP_ID = 'TU_APP_ID_AQUI';
   ```

---

## 🎛️ Características Técnicas

| Componente | Descripción |
|---|---|
| **Botón PTT** | Mantén para hablar, suelta para escuchar. |
| **16 Canales** | Canales codificados por color. Ambos usuarios deben estar en el mismo. |
| **Pantalla LCD** | Estado en tiempo real: TX/RX/CONN. |
| **Medidor de Señal** | Indicador de fuerza de 4 barras. |
| **Rejilla de Altavoz** | Animada (pulsa cuando hay audio). |
| **LEDs de Estado** | PWR / LINK / TX / RX en vivo. |

---

## 🏗️ Estructura del Código

```
src/
  components/     # SpeakerGrille, LCD, PTTButton, knobs...
  screens/        # RadioScreen (Layout principal)
  hooks/          # useWalkieTalkie (Lógica de estado)
  services/       # agoraService.js (Integración de voz)
  constants/      # config.js, theme.js
```

---

## 🛠 Comandos de Desarrollo
```bash
# Iniciar servidor local
npx expo start

# Re-generar instalador Android (APK)
eas build --platform android --profile preview

# Instalar en iPhone con cable (Solo 7 días)
npx expo run:ios --device
```

<img width="406" height="866" alt="Captura de Tela 2026-05-07 às 23 55 08" src="https://github.com/user-attachments/assets/b3f5d903-4e11-48c7-aa03-5c0b716bf0a3" />

