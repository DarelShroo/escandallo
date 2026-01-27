# Guía de Operaciones: Gestión de Servicios TravelRoad (Systemd)

Este documento detalla cómo gestionar todos los servicios de TravelRoad utilizando `systemctl`. Todas las tecnologías han sido configuradas como servicios permanentes del sistema.

## 1. Comandos Globales de Monitoreo

Para ver el estado de **todos** los servicios de TravelRoad a la vez:

```bash
sudo systemctl status "postgresql" "nginx" "pgadmin" "*_travelroad"
```

---

## 2. Gestión por Tecnología

### Infraestructura Base

- **PostgreSQL**: `sudo systemctl status postgresql`
- **pgAdmin4**: `sudo systemctl status pgadmin`
- **Nginx (Proxy)**: `sudo systemctl status nginx`

### Aplicaciones TravelRoad

| Tecnología  | Nombre del Servicio  | Comando de Estado                          | Puerto |
| :---------- | :------------------- | :----------------------------------------- | :----- |
| **Laravel** | `laravel_travelroad` | `sudo systemctl status laravel_travelroad` | 8001   |
| **Express** | `express_travelroad` | `sudo systemctl status express_travelroad` | 8002   |
| **Django**  | `django_travelroad`  | `sudo systemctl status django_travelroad`  | 8003   |
| **NestJS**  | `nestjs_travelroad`  | `sudo systemctl status nestjs_travelroad`  | 8004   |
| **Spring**  | `spring_travelroad`  | `sudo systemctl status spring_travelroad`  | 8005   |
| **Rails\*** | `nginx`              | `sudo systemctl status nginx`              | 8083   |

_\*Nota: Rails se gestiona directamente a través de Nginx con el módulo Passenger._

---

## 3. Comandos de Control (Start/Stop/Restart)

Para cualquier tecnología, usa el nombre del servicio indicado arriba:

```bash
# Ejemplo con Laravel
sudo systemctl start laravel_travelroad   # Iniciar
sudo systemctl stop laravel_travelroad    # Detener
sudo systemctl restart laravel_travelroad # Reiniciar
sudo systemctl enable laravel_travelroad  # Auto-arranque al encender
```

---

## 4. Visualización de Logs (Ver qué está pasando)

Si un servicio no arranca o quieres ver las peticiones en tiempo real:

```bash
# Ver logs de Django
sudo journalctl -u django_travelroad -f

# Ver logs de Spring Boot
sudo journalctl -u spring_travelroad -f

# Ver logs generales de Nginx (Rails y Errores de Proxy)
sudo tail -f /var/log/nginx/error.log
```

---

## 5. Resumen de Puertos y URLs

| Acceso Directo      | URL                                            |
| :------------------ | :--------------------------------------------- |
| **Laravel (PHP)**   | [http://localhost:8001](http://localhost:8001) |
| **Express (JS)**    | [http://localhost:8002](http://localhost:8002) |
| **Django (PY)**     | [http://localhost:8003](http://localhost:8003) |
| **NestJS (TS)**     | [http://localhost:8004](http://localhost:8004) |
| **Spring (Java)**   | [http://localhost:8005](http://localhost:8005) |
| **Rails (Ruby)**    | [http://localhost:8083](http://localhost:8083) |
| **pgAdmin (Admin)** | [http://localhost:8082](http://localhost:8082) |

---

## 6. Información Ejecutiva

### Objetivo

Estandarizar el despliegue, gestión y monitoreo de la aplicación TravelRoad a través de 6 entornos tecnológicos diferentes (MVC/MTV), utilizando una base de datos PostgreSQL compartida y servicios gestionados por `systemd`.

### Conclusiones

- **Interoperabilidad**: Se demuestra la viabilidad de compartir persistencia entre múltiples stacks tecnológicos.
- **Disponibilidad**: La configuración mediante servicios de sistema garantiza el auto-arranque y estabilidad de la plataforma completa.
- **Escalabilidad**: El uso de Nginx como proxy permite centralizar el tráfico y facilitar el crecimiento de la infraestructura.

### Bibliografía

- Django Software Foundation. (2024). _Django documentation_. https://docs.djangoproject.com/en/
- Express.js Contributors. (2024). _Express - Node.js web application framework_. https://expressjs.com/
- Gunicorn. (2024). _Gunicorn - Python WSGI HTTP Server_. https://docs.gunicorn.org/en/latest/
- Myśliwiec, K. (2024). _NestJS Documentation_. https://docs.nestjs.com/
- Nginx, Inc. (2024). _nginx documentation_. https://nginx.org/en/docs/
- Otwell, T. (2024). _Laravel Documentation_. https://laravel.com/docs/
- Phusion. (2024). _Passenger Library_. https://www.phusionpassenger.com/library/
- Rails Core Team. (2024) _Ruby on Rails Guides_. https://guides.rubyonrails.org/
- The PostgreSQL Global Development Group. (2024). _PostgreSQL 15 Documentation_. https://www.postgresql.org/docs/15/
- The systemd Contributors. (2024). _systemd - system and service manager_. https://www.freedesktop.org/wiki/Software/systemd/
- VMware Tanzu. (2024). _Spring Boot Reference Guide_. https://docs.spring.io/spring-boot/docs/current/reference/htmlsingle/
