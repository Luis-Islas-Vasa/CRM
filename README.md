# WhatsApp CRM - Powered by Chatwoot

## 🎯 Visión del Proyecto

Un **CRM empresarial completo** especializado en gestión de campañas de WhatsApp, utilizando directamente la API de Chatwoot (sin N8N). Sistema diseñado para escalabilidad, analytics avanzados y experiencia de usuario empresarial.

## 🏗️ Arquitectura del Sistema

### Stack Tecnológico

#### Backend
- **Framework**: Node.js + Express
- **Base de Datos**: PostgreSQL 15+ 
- **ORM**: Prisma (type-safe)
- **Queue System**: Redis + Bull
- **Autenticación**: JWT + Passport.js
- **Real-time**: Socket.IO
- **Testing**: Jest + Supertest

#### Frontend  
- **Framework**: React 18 + TypeScript
- **Estado**: Zustand
- **UI**: Material-UI v5
- **Charts**: Chart.js + react-chartjs-2
- **Build**: Vite

#### Infrastructure
- **Containerización**: Docker + Docker Compose
- **Reverse Proxy**: Nginx
- **Process Manager**: PM2
- **Monitoring**: Winston + Morgan

### Arquitectura de Datos

```
┌─────────────────────────────────────────┐
│             FRONTEND CRM                │
│  React + TypeScript + Material-UI      │
└─────────────────┬───────────────────────┘
                  │ HTTP/WebSocket
┌─────────────────▼───────────────────────┐
│             BACKEND API                 │
│  Node.js + Express + Prisma            │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐   │
│  │ Campaign│ │Chatwoot │ │Analytics│   │
│  │ Engine  │ │ Service │ │ Service │   │
│  └─────────┘ └─────────┘ └─────────┘   │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│           STORAGE LAYER                 │
│  ┌─────────────┐ ┌─────────────────────┐│
│  │ PostgreSQL  │ │     Redis Queue     ││
│  │  Database   │ │   + Cache Layer     ││
│  └─────────────┘ └─────────────────────┘│
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│           EXTERNAL APIs                 │
│  ┌─────────────┐ ┌─────────────────────┐│
│  │  Chatwoot   │ │    WhatsApp via     ││
│  │     API     │ │     Chatwoot        ││
│  └─────────────┘ └─────────────────────┘│
└─────────────────────────────────────────┘
```

## 🗄️ Esquema de Base de Datos

### Tablas Principales

#### users
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'agent',
  avatar_url TEXT,
  company_id INTEGER REFERENCES companies(id),
  chatwoot_access_token TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### companies
```sql
CREATE TABLE companies (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  chatwoot_base_url TEXT NOT NULL,
  chatwoot_account_id INTEGER NOT NULL,
  whatsapp_inbox_id INTEGER,
  settings JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### contacts
```sql
CREATE TABLE contacts (
  id SERIAL PRIMARY KEY,
  chatwoot_id INTEGER,
  name VARCHAR(255),
  phone VARCHAR(50) NOT NULL,
  email VARCHAR(255),
  source VARCHAR(100),
  tags TEXT[],
  lead_score INTEGER DEFAULT 0,
  status VARCHAR(50) DEFAULT 'active',
  custom_attributes JSONB,
  company_id INTEGER REFERENCES companies(id),
  last_interaction_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_contacts_phone ON contacts(phone);
CREATE INDEX idx_contacts_email ON contacts(email);
CREATE INDEX idx_contacts_company ON contacts(company_id);
```

#### campaigns
```sql
CREATE TABLE campaigns (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  type VARCHAR(50) NOT NULL, -- promotional, transactional, nurturing
  status VARCHAR(50) DEFAULT 'draft', -- draft, scheduled, running, paused, completed, failed
  template_name VARCHAR(255),
  template_data JSONB,
  audience_filter JSONB,
  scheduled_at TIMESTAMP,
  executed_at TIMESTAMP,
  completed_at TIMESTAMP,
  company_id INTEGER REFERENCES companies(id),
  created_by INTEGER REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### campaign_executions
```sql
CREATE TABLE campaign_executions (
  id SERIAL PRIMARY KEY,
  campaign_id INTEGER REFERENCES campaigns(id),
  contact_id INTEGER REFERENCES contacts(id),
  chatwoot_conversation_id INTEGER,
  chatwoot_message_id INTEGER,
  status VARCHAR(50), -- pending, sent, delivered, read, failed, replied
  sent_at TIMESTAMP,
  delivered_at TIMESTAMP,
  read_at TIMESTAMP,
  replied_at TIMESTAMP,
  error_message TEXT,
  retry_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_executions_campaign ON campaign_executions(campaign_id);
CREATE INDEX idx_executions_contact ON campaign_executions(contact_id);
CREATE INDEX idx_executions_status ON campaign_executions(status);
```

## 🔌 API Endpoints

### Autenticación
```
POST /api/auth/login          # Autenticación de usuarios
POST /api/auth/register       # Registro de nuevos usuarios  
POST /api/auth/refresh        # Renovar token JWT
POST /api/auth/logout         # Cerrar sesión
```

### Dashboard
```
GET  /api/dashboard/metrics          # Métricas principales
GET  /api/dashboard/analytics/{period} # Datos analíticos
GET  /api/dashboard/health           # Estado del sistema
```

### Contactos
```
GET    /api/contacts                 # Listar contactos con filtros
POST   /api/contacts                 # Crear nuevo contacto
GET    /api/contacts/{id}            # Obtener contacto específico
PUT    /api/contacts/{id}            # Actualizar contacto
DELETE /api/contacts/{id}            # Eliminar contacto
POST   /api/contacts/import          # Importación masiva CSV/Excel
POST   /api/contacts/sync            # Sincronizar con Chatwoot
```

### Campañas
```
GET    /api/campaigns                # Listar campañas
POST   /api/campaigns                # Crear nueva campaña
GET    /api/campaigns/{id}           # Obtener campaña específica
PUT    /api/campaigns/{id}           # Actualizar campaña
DELETE /api/campaigns/{id}           # Eliminar campaña
POST   /api/campaigns/{id}/execute   # Ejecutar campaña
POST   /api/campaigns/{id}/pause     # Pausar campaña
GET    /api/campaigns/{id}/metrics   # Métricas de campaña
GET    /api/campaigns/{id}/executions # Estados de ejecución
```

### Plantillas WhatsApp
```
GET  /api/templates                  # Listar plantillas WhatsApp
POST /api/templates/sync             # Sincronizar desde Chatwoot/Meta
GET  /api/templates/{id}/preview     # Preview de plantilla
POST /api/templates/{id}/test        # Enviar mensaje de prueba
```

### Conversaciones
```
GET  /api/conversations              # Listar conversaciones
GET  /api/conversations/{id}         # Obtener conversación específica
POST /api/conversations/{id}/messages # Enviar mensaje
PUT  /api/conversations/{id}/assign  # Asignar agente
POST /api/conversations/sync         # Sincronizar desde Chatwoot
```

### Integración Chatwoot
```
POST /api/chatwoot/webhook           # Webhook para eventos Chatwoot
POST /api/chatwoot/sync              # Sincronización manual
GET  /api/chatwoot/health            # Verificar conexión
POST /api/chatwoot/test              # Probar configuración
```

## ⚙️ Servicios Backend

### ChatwootService
```javascript
class ChatwootService {
  constructor(baseUrl, accessToken) {
    this.baseUrl = baseUrl;
    this.accessToken = accessToken;
    this.client = axios.create({
      baseURL: baseUrl,
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      timeout: 30000,
      retry: 3
    });
  }

  async createContact(contactData) {
    try {
      const response = await this.client.post('/contacts', {
        inbox_id: this.whatsappInboxId,
        name: contactData.name,
        phone_number: contactData.phone,
        email: contactData.email,
        custom_attributes: contactData.customAttributes
      });
      return response.data;
    } catch (error) {
      throw new ChatwootAPIError('Failed to create contact', error);
    }
  }

  async sendWhatsAppTemplate(conversationId, templateData) {
    try {
      const response = await this.client.post(
        `/conversations/${conversationId}/messages`,
        {
          content: templateData.content,
          message_type: 'outgoing',
          template_params: {
            name: templateData.name,
            category: templateData.category,
            language: templateData.language,
            processed_params: templateData.params
          }
        }
      );
      return response.data;
    } catch (error) {
      throw new ChatwootAPIError('Failed to send template', error);
    }
  }

  async searchContact(phone) {
    const response = await this.client.get('/contacts/search', {
      params: { q: phone }
    });
    return response.data;
  }
}
```

### CampaignService
```javascript
class CampaignService {
  constructor(chatwootService, queueService) {
    this.chatwootService = chatwootService;
    this.queueService = queueService;
    this.batchSize = 10;
    this.delayBetweenBatches = 2000; // WhatsApp rate limiting
  }

  async executeCampaign(campaignId) {
    const campaign = await this.getCampaign(campaignId);
    const contacts = await this.getFilteredContacts(campaign.audienceFilter);
    
    // Actualizar status
    await this.updateCampaignStatus(campaignId, 'running');
    
    // Crear batches para rate limiting
    const batches = this.createBatches(contacts, this.batchSize);
    
    // Procesar cada batch
    for (let i = 0; i < batches.length; i++) {
      const batch = batches[i];
      
      // Procesar batch en paralelo
      const batchPromises = batch.map(contact => 
        this.processContact(campaign, contact)
      );
      
      await Promise.allSettled(batchPromises);
      
      // Update progress
      const progress = Math.round(((i + 1) / batches.length) * 100);
      await this.updateCampaignProgress(campaignId, progress);
      
      // Rate limiting delay
      if (i < batches.length - 1) {
        await this.delay(this.delayBetweenBatches);
      }
    }
    
    // Finalizar campaña
    await this.updateCampaignStatus(campaignId, 'completed');
  }

  async processContact(campaign, contact) {
    try {
      // 1. Buscar/crear contacto en Chatwoot
      let chatwootContact = await this.chatwootService.searchContact(contact.phone);
      
      if (!chatwootContact || chatwootContact.payload.length === 0) {
        chatwootContact = await this.chatwootService.createContact(contact);
      }
      
      // 2. Crear conversación
      const conversation = await this.chatwootService.createConversation(
        chatwootContact.id,
        this.chatwootService.whatsappInboxId
      );
      
      // 3. Enviar template
      const templateData = this.prepareTemplateData(campaign.template, contact);
      const message = await this.chatwootService.sendWhatsAppTemplate(
        conversation.id,
        templateData
      );
      
      // 4. Registrar ejecución exitosa
      await this.recordExecution(campaign.id, contact.id, {
        status: 'sent',
        chatwootConversationId: conversation.id,
        chatwootMessageId: message.id
      });
      
      return { success: true, contact, message };
      
    } catch (error) {
      // Registrar error
      await this.recordExecution(campaign.id, contact.id, {
        status: 'failed',
        errorMessage: error.message
      });
      
      return { success: false, contact, error };
    }
  }
}
```

## 🚀 Quick Start

### 1. Prerrequisitos
```bash
# Instalar Docker y Docker Compose
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Instalar Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### 2. Configuración
```bash
# Clonar proyecto
git clone https://github.com/tu-usuario/whatsapp-crm-chatwoot.git
cd whatsapp-crm-chatwoot

# Configurar variables de entorno
cp .env.example .env
nano .env

# Variables principales:
# CHATWOOT_BASE_URL=https://chatwoot.orquestra.xyz/api/v1/accounts/1
# CHATWOOT_ACCESS_TOKEN=your-chatwoot-access-token
# WHATSAPP_INBOX_ID=2
# DATABASE_URL=postgresql://crm_user:password@postgres:5432/whatsapp_crm
# REDIS_URL=redis://redis:6379
# JWT_SECRET=your-super-secret-jwt-key
```

### 3. Despliegue
```bash
# Iniciar servicios
docker-compose up -d

# Verificar servicios
docker-compose ps

# Ver logs
docker-compose logs -f backend
```

### 4. Configuración Inicial
```bash
# Ejecutar migraciones
docker-compose exec backend npm run migrate

# Crear usuario administrador
docker-compose exec backend npm run seed

# Acceder a la aplicación
# http://localhost:3000
```

## 📈 Métricas y Monitoreo

### Health Checks
```javascript
// GET /api/health
{
  "status": "healthy",
  "services": {
    "database": {
      "status": "healthy",
      "responseTime": "45ms"
    },
    "redis": {
      "status": "healthy", 
      "connections": 8
    },
    "chatwoot": {
      "status": "healthy",
      "responseTime": "120ms"
    }
  },
  "uptime": "5d 12h 34m"
}
```

### Métricas de Performance
- **Tiempo de respuesta API**: < 200ms promedio
- **Throughput**: 1000+ req/min
- **Rate Limiting WhatsApp**: Respeta límites Meta
- **Queue Processing**: < 2s por mensaje
- **Database Queries**: < 50ms promedio

## 🔒 Seguridad

### Implementaciones de Seguridad
- **Autenticación JWT** con refresh tokens
- **Rate Limiting** por IP y usuario
- **Input Validation** con Joi schemas
- **SQL Injection Protection** vía Prisma ORM
- **CORS** configurado apropiadamente
- **Headers de Seguridad** con Helmet.js
- **Secrets Management** vía variables de entorno
- **API Key Encryption** en base de datos

### GDPR Compliance
- **Opt-out Management** automático
- **Data Export** en formato JSON/CSV
- **Data Deletion** con soft-delete
- **Audit Logs** para compliance
- **Consent Tracking** por contacto

## 📊 Analytics y Reportes

### KPIs Principales
- **Delivery Rate**: % mensajes entregados
- **Response Rate**: % contactos que responden
- **Conversion Rate**: % contactos que convierten
- **Cost Per Conversation**: ROI por campaña
- **Lead Score Distribution**: Calidad de leads
- **Agent Performance**: Métricas por agente

### Reportes Automatizados
- **Daily Dashboard**: Métricas diarias por email
- **Weekly Performance**: Reporte semanal ejecutivo  
- **Monthly Analytics**: Análisis mensual completo
- **Campaign ROI**: Retorno de inversión por campaña
- **Contact Insights**: Análisis de comportamiento

## 🧪 Testing

### Estrategia de Testing
```bash
# Unit Tests
npm run test:unit

# Integration Tests  
npm run test:integration

# E2E Tests
npm run test:e2e

# Coverage Report
npm run test:coverage
```

### Ambientes de Testing
- **Development**: Datos de prueba locales
- **Staging**: Replica de producción
- **Production**: Ambiente real con monitoreo

## 🚢 Deployment

### Docker Compose Production
```yaml
version: '3.8'
services:
  backend:
    build: ./backend
    environment:
      - NODE_ENV=production
    deploy:
      replicas: 3
      restart_policy:
        condition: on-failure
        max_attempts: 3
      resources:
        limits:
          memory: 512M
        reservations:
          memory: 256M
```

### CI/CD Pipeline
```yaml
# .github/workflows/deploy.yml
name: Deploy to Production
on:
  push:
    branches: [main]
    
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Run Tests
        run: npm test
        
  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - name: Build Docker Image
        run: docker build -t whatsapp-crm:latest .
        
  deploy:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to Server
        run: |
          docker-compose down
          docker-compose up -d
```

## 📚 Documentación Adicional

- [API Documentation](./docs/api.md)
- [Database Schema](./docs/database.md)  
- [Deployment Guide](./docs/deployment.md)
- [Contributing Guide](./docs/contributing.md)
- [Troubleshooting](./docs/troubleshooting.md)

## 🤝 Contribución

### Development Workflow
```bash
# Fork del repositorio
git fork https://github.com/tu-usuario/whatsapp-crm-chatwoot.git

# Crear feature branch
git checkout -b feature/nueva-funcionalidad

# Hacer cambios y commit
git commit -m "feat: agregar nueva funcionalidad"

# Push y Pull Request
git push origin feature/nueva-funcionalidad
```

### Code Standards
- **ESLint + Prettier** para formateo
- **Conventional Commits** para mensajes
- **TypeScript** para type safety
- **Tests** requeridos para nuevas features

## 📞 Soporte

- **Issues**: GitHub Issues para bugs
- **Features**: GitHub Discussions para ideas
- **Email**: soporte@whatsapp-crm.com  
- **Documentación**: Wiki del proyecto

---

**¡Tu CRM empresarial de WhatsApp está listo para escalar! 🚀**