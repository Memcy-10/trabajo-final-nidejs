# Evidencias del proyecto

Fecha de ejecucion: 2026-12-06

## Despliegue en Render

1. **Gestion:** servicio conectado a `srv-gestion` y marcado como `Live`.

   ![Panel de Render del servicio de gestion](01-render-gestion.png)

2. **Autenticacion:** servicio conectado a `srv-autenticacion` y marcado como `Live`.

   ![Panel de Render del servicio de autenticacion](02-render-autenticacion.png)

3. **Reportes:** servicio conectado a `srv-reportes` y marcado como `Live`.

   ![Panel de Render del servicio de reportes](03-render-reportes.png)

4. **Vista general:** los tres servicios aparecen desplegados desde sus ramas del repositorio.

   ![Vista general de los servicios en Render](04-render-vista-general.png)

## Pruebas en Postman

Se utilizo Postman con un poco de ayuda de la IA integrada de Postman. Los resultados de las pruebas fueron correctos, excepto Facebook, que queda pendiente por lo explicado en su apartado.

![Coleccion de pruebas en Postman](06-postman-pruebas.png)

La siguiente captura reúne las peticiones existentes en Postman. Todas funcionaron excepto Facebook, cuya explicación se conserva en el apartado correspondiente.

![Evidencias métodos Postman](evidencias_metodos_postman.png)

![Resultado OAuth de Google con el codigo oculto](05-oauth-google.jpg)

## PDF del reporte

El reporte se genero desde el endpoint protegido de Render. La respuesta fue `200`, con tipo `application/pdf` y firma PDF valida.

[Abrir o descargar el reporte de personas](Reporte_personas.pdf)

## Facebook OAuth pendiente

Facebook es la unica prueba OAuth que no quedo aprobada. Tras configurar el dominio y solicitar el permiso `email`, el flujo avanzo hasta la pantalla de consentimiento, que indica que el uso de permisos aun requiere aprobacion de Meta. Al volver al servicio, el callback termino con `State OAuth invalido`; por ello no se obtuvo un inicio de sesion Facebook

## Evidencias de gestión de personal y errores controlados

Servicios probados: autenticación <https://autenticacion-qqbe.onrender.com> y gestión <https://gestion-i8wa.onrender.com>. Fecha: 2026-12-05.

Las siguientes capturas muestran las peticiones reales al despliegue. En la evidencia 10c se incluye el resultado HTTP 403 compartido desde Postman. El intento previo con credenciales inválidas, que respondió 401, se conserva aparte para no confundirlo con ese resultado.

| Evidencia | Códigos HTTP reales |
|---|---|
| [09a_personas.png](./09a_personas.png) | POST 201<br>GET 200<br>GET 200 |
| [09b_telefonos.png](./09b_telefonos.png) | POST 201<br>GET 200 |
| [09c_redes.png](./09c_redes.png) | POST 201<br>GET 200 |
| [09d_perfiles.png](./09d_perfiles.png) | POST 201<br>GET 200 |
| [10a_error_400.png](./10a_error_400.png) | POST 400<br>POST 400 |
| [10b_error_401.png](./10b_error_401.png) | GET 401<br>GET 401 |
| [10c_error_403.png](./10c_error_403.png) | POST 403 |
| [10d_error_404.png](./10d_error_404.png) | GET 404<br>PUT 404 |
| [10e_error_409.png](./10e_error_409.png) | POST 409<br>DELETE 409 |

El reintento anterior de 10c que respondió HTTP 401 «Credenciales inválidas» está disponible en [10c_reintento_401.png](./10c_reintento_401.png); no corresponde al resultado 403 de la captura compartida.
