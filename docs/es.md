# Proximus

Supervise su Internet Box y su decodificador de TV Proximus (Bélgica) desde Gladys.

## Qué hace

Comprueba, desde su red local, que la **Internet Box** y el **decodificador de TV** responden. Nada sale de su casa: ni cuenta ni nube. Abre una conexión TCP con cada dispositivo y mide el tiempo de respuesta. Proximus no ofrece una API pública para estos dispositivos, por lo que el control remoto del decodificador (canales, volumen) **no** está soportado.

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **Proximus** y pulse **Instalar**.
3. Espere a que arranque el contenedor.

## Configuración

- **Dirección / puerto de la Internet Box**: `192.168.1.1` y `80` por defecto.
- **Dirección / puerto del decodificador**: la IP del decodificador (véase la lista de dispositivos de la caja; resérvela en la caja para que no cambie). El puerto `6466` es el servicio de mando de Android TV. Un decodificador en reposo profundo puede aparecer sin conexión.
- **Tiempo de espera** e **intervalo de comprobación** (mínimo un minuto).

El botón **Probar la conexión** verifica sus ajustes.

## Dispositivos

Cada dispositivo supervisado tiene un sensor **en línea** y un sensor de **latencia** (ms), con historial.

## Escenas y paneles

- Disparadores: **Dispositivo sin conexión** y **Dispositivo de nuevo en línea** (filtro por dispositivo; variables `name` y `device`). Nada se dispara al arrancar.
- Acción: **Comprobar la conexión ahora** (salidas `online` y `latency_ms`).
- Widget **Estado de Proximus**: estado, latencia y botón _Comprobar ahora_.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra un issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-proximus-internet-box-and-tv-decoder/issues).
