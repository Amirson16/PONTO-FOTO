# Ponto Foto

App Expo (iOS) para registrar com foto a **entrada** e **saída** do trabalho, organizadas num calendário.

## Rodar
`npm install`
`npx expo start`  -> abra com o app **Expo Go** no iPhone (escaneie o QR code).

## Recursos
- **Acesso local**: câmera (expo-camera) + galeria de fotos (expo-media-library, álbum "Ponto Fotos").
- **Bibliotecas fora da sala de aula**: expo-camera, expo-media-library, expo-haptics, expo-sharing, expo-file-system.
- **AsyncStorage**: registros (dia, hora, caminho da foto) persistem após fechar o app.
