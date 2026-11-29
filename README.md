# Temporizador Pomodoro (React + Vite)

Aplicación de productividad con temporizador Pomodoro, notificaciones del navegador, sonido mediante Web Audio API y estadísticas persistidas en LocalStorage.

## Características

- Trabajo/Descansos configurables (corto y largo)
- Inicio automático opcional de la siguiente fase
- Notificaciones nativas al finalizar cada fase
- Sonido de finalización (Web Audio API)
- Persistencia de configuración y estadísticas (LocalStorage)
- Historial de sesiones y totales de tiempo

## Scripts

- `npm install` — instala dependencias
- `npm run dev` — modo desarrollo
- `npm run lint` — ejecuta ESLint
- `npm run build` — produce build de producción
- `npm run preview` — previsualiza el build

## Atajos de teclado

- `P` — iniciar / pausar
- `R` — reiniciar fase actual
- `N` — pasar a la siguiente fase
- `F` — activar / salir del modo enfoque

## Permisos de notificaciones

La app solicitará permiso de notificaciones. Si las bloqueas, puedes habilitarlas desde la configuración del navegador.

## Sonido

Los navegadores requieren interacción del usuario para iniciar audio. El primer click en “Iniciar” habilita el contexto de audio.

## Estructura

- `src/pages/Home.jsx` — página principal y coordinación de estado/atajos
- `src/features/pomodoro/hooks/usePomodoro.js` — lógica del temporizador y fases
- `src/features/pomodoro/services/notifications.js` — permisos y envío de notificaciones
- `src/features/pomodoro/services/soundManager.js` — tono/chime de finalización (Web Audio)
- `src/features/pomodoro/utils/dateUtils.js` — utilidades de fechas semanales
- `src/features/pomodoro/components/*` — UI (`Timer`, `Controls`, `Settings`, `Stats`, `WeeklyChart`)
- `src/shared/hooks/useLocalStorage.js` — helper de persistencia
