# 🚀 Guía de Setup Rápido - WhatsApp CRM

## ⚡ Quick Start (5 minutos)

### 1. Prerrequisitos
```bash
# Verificar Docker
docker --version  # Debe ser 20.10+
docker-compose --version  # Debe ser 1.29+

# Verificar Git
git --version
```

### 2. Clonar y Configurar
```bash
# Clonar proyecto
git clone https://github.com/tu-usuario/whatsapp-crm-chatwoot.git
cd whatsapp-crm-chatwoot

# Configurar variables de entorno
cp .env.example .env

# Editar configuración (IMPORTANTE)
nano .env
```

### 3. Configuración Mínima Requerida
Edita el archivo `.env` y configura **OBLIGATORIAMENTE**:

```bash
# ✅ REQUERIDO: Chatwoot Integration
CHATWOOT_BASE_URL=https://tu-chatwoot.com/api/v1/accounts/1
CHATWOOT_ACCESS_TOKEN=tu_token_de_chatwoot
WHATSAPP_INBOX_ID=2

# ✅ REQUERIDO: Seguridad
POSTGRES_PASSWORD=password_muy_seguro_aqui
REDIS_PASSWORD=redis_password_seguro
JWT_SECRET=jwt_secreto_minimo_256_bits
```

### 4. Obtener Token de Chatwoot
1. Ir a tu Chatwoot → **Profile Settings**
2. Scroll down hasta **Access Token** 
3. Click **Generate New Token**
4. Copiar el token y pegarlo en `CHATWOOT_ACCESS_TOKEN`

### 5. Verificar Inbox ID de WhatsApp
1. Ir a Chatwoot → **Settings → Inboxes**
2. Click en tu inbox de WhatsApp
3. Verificar el ID en la URL: `/app/accounts/1/settings/inboxes/{INBOX_ID}`
4. Usar ese número en `WHATSAPP_INBOX_ID`

### 6. Iniciar Sistema
```bash
# Iniciar todos los servicios
docker-compose up -d

# Verificar que todo esté corriendo
docker-compose ps

# Ver logs si hay problemas
docker-compose logs -f backend
```

### 7. Configuración Inicial
```bash
# Ejecutar migraciones de base de datos
docker-compose exec backend npm run migrate

# Crear usuario administrador inicial
docker-compose exec backend npm run seed

# Acceder a la aplicación
# Frontend: http://localhost:3000
# Backend API: http://localhost:3001/api
```

## 🔧 Configuración Detallada

### Configurar Chatwoot Webhook (Opcional)
Para recibir actualizaciones en tiempo real:

```bash
# URL del webhook en tu CRM
https://tu-dominio.com/api/chatwoot/webhook

# Configurar en Chatwoot:
# Settings → Account → Webhooks → Add Webhook
```

### Configurar Email (Opcional)
Para reportes automáticos y notificaciones:

```bash
# Gmail ejemplo
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=tu-email@gmail.com
SMTP_PASSWORD=tu-app-password  # No tu password normal
FROM_EMAIL=noreply@tu-empresa.com
```

### Configurar SSL/HTTPS (Producción)
```bash
# 1. Obtener certificados SSL (Let's Encrypt recomendado)
certbot certonly --standalone -d tu-dominio.com

# 2. Configurar en .env
SSL_CERT_PATH=/etc/nginx/ssl/cert.pem
SSL_KEY_PATH=/etc/nginx/ssl/private.key

# 3. Reiniciar nginx
docker-compose restart nginx
```

## 🧪 Verificar Instalación

### Health Checks
```bash
# Backend health
curl http://localhost:3001/api/health

# Frontend 
curl http://localhost:3000

# Base de datos
docker-compose exec postgres pg_isready -U crm_user

# Redis
docker-compose exec redis redis-cli ping
```

### Test de Chatwoot Integration
```bash
# Probar conexión con Chatwoot
curl -X POST http://localhost:3001/api/chatwoot/test \
  -H "Content-Type: application/json"

# Deberías ver: {"status": "connected", "account": {...}}
```

## 🐞 Solución de Problemas

### Error: "Cannot connect to Chatwoot"
```bash
# Verificar URL y token
echo $CHATWOOT_BASE_URL
echo $CHATWOOT_ACCESS_TOKEN

# Test manual
curl -H "Authorization: Bearer $CHATWOOT_ACCESS_TOKEN" \
  $CHATWOOT_BASE_URL/contacts

# Si da 401: Token incorrecto
# Si da 404: URL incorrecta
```

### Error: "Database connection failed"
```bash
# Ver logs del postgres
docker-compose logs postgres

# Conectar manualmente
docker-compose exec postgres psql -U crm_user -d whatsapp_crm

# Recrear base de datos si es necesario
docker-compose down -v
docker-compose up -d postgres
```

### Error: "Redis connection refused"
```bash
# Verificar Redis
docker-compose logs redis

# Test manual
docker-compose exec redis redis-cli ping

# Debería responder: PONG
```

### Frontend no carga
```bash
# Ver logs del frontend
docker-compose logs frontend

# Verificar URL del backend
echo $REACT_APP_API_URL

# Reconstruir si cambió configuración
docker-compose build frontend
docker-compose up -d frontend
```

## 📊 Monitoreo (Opcional)

### Activar Prometheus + Grafana
```bash
# Iniciar servicios de monitoreo
docker-compose --profile monitoring up -d

# Acceder a dashboards
# Prometheus: http://localhost:9090
# Grafana: http://localhost:3003 (admin/admin)
```

### Logs de Aplicación
```bash
# Logs en tiempo real
docker-compose logs -f backend

# Logs específicos por servicio
docker-compose logs backend
docker-compose logs queue-worker
docker-compose logs nginx

# Logs guardados en volumes
docker run --rm -v whatsapp-crm_backend_logs:/logs alpine ls -la /logs
```

## 🔒 Seguridad en Producción

### Checklist de Seguridad
- [ ] Cambiar passwords por defecto
- [ ] Configurar SSL/HTTPS
- [ ] Configurar firewall (solo puertos 80, 443)
- [ ] Rate limiting habilitado
- [ ] Backup automático configurado
- [ ] Monitoreo de logs activo

### Comandos de Seguridad
```bash
# Generar passwords seguros
openssl rand -hex 32  # Para JWT_SECRET
openssl rand -base64 32  # Para passwords

# Verificar puertos abiertos
nmap localhost

# Solo 80, 443, 22 deberían estar abiertos en producción
```

## 🔄 Backup y Restore

### Backup Manual
```bash
# Backup de base de datos
docker-compose exec postgres pg_dump -U crm_user whatsapp_crm > backup_$(date +%Y%m%d_%H%M%S).sql

# Backup de archivos uploaded
docker run --rm -v whatsapp-crm_backend_uploads:/data -v $(pwd):/backup alpine tar czf /backup/uploads_backup.tar.gz /data
```

### Restore
```bash
# Restore base de datos
cat backup_20241129_120000.sql | docker-compose exec -T postgres psql -U crm_user whatsapp_crm

# Restore archivos
docker run --rm -v whatsapp-crm_backend_uploads:/data -v $(pwd):/backup alpine tar xzf /backup/uploads_backup.tar.gz -C /
```

## 🚢 Deploy en Producción

### Servidor Recomendado
- **CPU**: 4 cores mínimo
- **RAM**: 8GB mínimo  
- **Disco**: 100GB SSD mínimo
- **OS**: Ubuntu 20.04+ LTS

### Steps de Deploy
```bash
# 1. Servidor preparado con Docker
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER

# 2. Clonar proyecto
git clone https://github.com/tu-usuario/whatsapp-crm-chatwoot.git
cd whatsapp-crm-chatwoot

# 3. Configurar producción
cp .env.example .env
nano .env  # Configurar para producción

# 4. Setup SSL
sudo apt install certbot
sudo certbot certonly --standalone -d tu-dominio.com

# 5. Deploy
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

## 📞 Soporte

### Logs Importantes
```bash
# Aplicación principal
docker-compose logs -f backend

# Worker de colas
docker-compose logs -f queue-worker  

# Base de datos
docker-compose logs postgres

# Nginx/proxy
docker-compose logs nginx
```

### Comandos Útiles
```bash
# Reiniciar servicio específico
docker-compose restart backend

# Reconstruir después de cambios de código
docker-compose build backend
docker-compose up -d backend

# Ver recursos utilizados
docker stats

# Limpiar containers viejos
docker system prune -a
```

### Contacto
- **GitHub Issues**: Para bugs y features
- **Email**: soporte@whatsapp-crm.com
- **Documentación**: https://docs.whatsapp-crm.com

---

**¡Tu CRM está listo para enviar campañas de WhatsApp! 🚀**

**Siguiente paso**: Ir a http://localhost:3000 y crear tu primera campaña.