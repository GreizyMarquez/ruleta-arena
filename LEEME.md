# Ruleta arena 2027: puesta en marcha

1. **Firebase:** crea un proyecto nuevo (por ejemplo `arena-ruleta`, plan Spark).
2. **Firestore Database:** créala en modo producción.
3. **Authentication:** activa "Correo electrónico/contraseña" y agrega un usuario con tu correo y una contraseña que solo tú conozcas. Hazlo ANTES de publicar las reglas.
4. **Reglas:** en `firestore.rules` cambia `CAMBIAR@CORREO.COM` por ese correo (en minúsculas). Pega todo en Firestore > Reglas y publica.
5. **Configuración:** registra una app web, copia sus datos en `config.js`.
6. **GitHub:** crea un repositorio, por ejemplo `ruleta-arena`, sube todos los archivos sueltos (sin carpeta) y activa Pages.
7. Entra a `https://TU-USUARIO.github.io/ruleta-arena/panel.html`. La franja amarilla de "Modo prueba" ya no debe aparecer.

## Prueba antes del lanzamiento
- En "1. Configurar" usa por un momento fechas de diciembre y referencias que sí se vendieron. Carga una exportación real.
- Crea los enlaces y ábrete uno desde otro celular. Gira, vuelve a abrirlo: debe mostrar el mismo resultado.
- Abre `panel.html` en una ventana de incógnito: debe pedir correo y contraseña.
- Al terminar, anula los enlaces de prueba y restablece fechas, referencias y unidades.

No subas a GitHub exportaciones de VTEX ni listas de clientes: el repositorio es público.
