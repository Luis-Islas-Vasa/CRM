# Crear la arquitectura técnica completa del proyecto
import json

# Stack tecnológico recomendado
tech_stack = {
    "Backend": {
        "Framework": "Node.js + Express",
        "Database": "PostgreSQL 15+",
        "ORM": "Prisma (type-safe)",
        "Queue": "Redis + Bull",
        "Auth": "JWT + Passport.js",
        "API_Client": "Axios con retry logic",
        "Rate_Limiting": "express-rate-limit + redis",
        "Real_time": "Socket.IO",
        "Validation": "Joi",
        "Testing": "Jest + Supertest"
    },
    "Frontend": {
        "Framework": "React 18 + TypeScript",
        "State_Management": "Zustand",
        "UI_Components": "Material-UI v5",
        "Charts": "Chart.js + react-chartjs-2",
        "Forms": "React Hook Form",
        "HTTP_Client": "React Query + Axios",
        "Real_time": "Socket.IO Client",
        "Build_Tool": "Vite",
        "Testing": "Vitest + Testing Library"
    },
    "Infrastructure": {
        "Container": "Docker + Docker Compose",
        "Reverse_Proxy": "Nginx",
        "Process_Manager": "PM2",
        "Environment": "dotenv",
        "Monitoring": "Winston + Morgan",
        "Health_Checks": "Custom endpoints"
    },
    "External_APIs": {
        "Chatwoot": "Application API v1.0",
        "WhatsApp": "Via Chatwoot integration",
        "Google_Sheets": "Google Sheets API v4 (opcional)",
        "Email": "Nodemailer + SMTP"
    }
}

# Estructura de la base de datos PostgreSQL
database_schema = {
    "users": [
        "id SERIAL PRIMARY KEY",
        "name VARCHAR(255) NOT NULL",
        "email VARCHAR(255) UNIQUE NOT NULL", 
        "password_hash VARCHAR(255) NOT NULL",
        "role VARCHAR(50) DEFAULT 'agent'",
        "avatar_url TEXT",
        "company_id INTEGER REFERENCES companies(id)",
        "chatwoot_access_token TEXT",
        "is_active BOOLEAN DEFAULT true",
        "created_at TIMESTAMP DEFAULT NOW()",
        "updated_at TIMESTAMP DEFAULT NOW()"
    ],
    "companies": [
        "id SERIAL PRIMARY KEY",
        "name VARCHAR(255) NOT NULL",
        "chatwoot_base_url TEXT NOT NULL",
        "chatwoot_account_id INTEGER NOT NULL",
        "whatsapp_inbox_id INTEGER",
        "settings JSONB",
        "created_at TIMESTAMP DEFAULT NOW()",
        "updated_at TIMESTAMP DEFAULT NOW()"
    ],
    "contacts": [
        "id SERIAL PRIMARY KEY", 
        "chatwoot_id INTEGER",
        "name VARCHAR(255)",
        "phone VARCHAR(50) NOT NULL",
        "email VARCHAR(255)",
        "source VARCHAR(100)",
        "tags TEXT[]",
        "lead_score INTEGER DEFAULT 0",
        "status VARCHAR(50) DEFAULT 'active'",
        "custom_attributes JSONB",
        "company_id INTEGER REFERENCES companies(id)",
        "last_interaction_at TIMESTAMP",
        "created_at TIMESTAMP DEFAULT NOW()",
        "updated_at TIMESTAMP DEFAULT NOW()",
        "INDEX (phone), INDEX (email), INDEX (company_id)"
    ],
    "campaigns": [
        "id SERIAL PRIMARY KEY",
        "name VARCHAR(255) NOT NULL",
        "description TEXT",
        "type VARCHAR(50) NOT NULL", # promotional, transactional, nurturing
        "status VARCHAR(50) DEFAULT 'draft'", # draft, scheduled, running, paused, completed, failed
        "template_name VARCHAR(255)",
        "template_data JSONB",
        "audience_filter JSONB",
        "scheduled_at TIMESTAMP",
        "executed_at TIMESTAMP",
        "completed_at TIMESTAMP",
        "company_id INTEGER REFERENCES companies(id)",
        "created_by INTEGER REFERENCES users(id)",
        "created_at TIMESTAMP DEFAULT NOW()",
        "updated_at TIMESTAMP DEFAULT NOW()"
    ],
    "campaign_executions": [
        "id SERIAL PRIMARY KEY",
        "campaign_id INTEGER REFERENCES campaigns(id)",
        "contact_id INTEGER REFERENCES contacts(id)",
        "chatwoot_conversation_id INTEGER",
        "chatwoot_message_id INTEGER",
        "status VARCHAR(50)", # pending, sent, delivered, read, failed, replied
        "sent_at TIMESTAMP",
        "delivered_at TIMESTAMP", 
        "read_at TIMESTAMP",
        "replied_at TIMESTAMP",
        "error_message TEXT",
        "retry_count INTEGER DEFAULT 0",
        "created_at TIMESTAMP DEFAULT NOW()",
        "INDEX (campaign_id), INDEX (contact_id), INDEX (status)"
    ],
    "conversations": [
        "id SERIAL PRIMARY KEY",
        "chatwoot_id INTEGER NOT NULL",
        "contact_id INTEGER REFERENCES contacts(id)",
        "status VARCHAR(50)",
        "assigned_agent_id INTEGER REFERENCES users(id)",
        "labels TEXT[]",
        "last_message_content TEXT",
        "last_message_at TIMESTAMP",
        "response_time_seconds INTEGER",
        "messages_count INTEGER DEFAULT 0",
        "company_id INTEGER REFERENCES companies(id)",
        "created_at TIMESTAMP DEFAULT NOW()",
        "updated_at TIMESTAMP DEFAULT NOW()",
        "INDEX (chatwoot_id), INDEX (contact_id), INDEX (company_id)"
    ],
    "templates": [
        "id SERIAL PRIMARY KEY", 
        "chatwoot_template_name VARCHAR(255) NOT NULL",
        "display_name VARCHAR(255) NOT NULL",
        "category VARCHAR(50)",
        "language VARCHAR(10) DEFAULT 'es_MX'",
        "status VARCHAR(50)", # approved, pending, rejected
        "components JSONB",
        "usage_stats JSONB",
        "company_id INTEGER REFERENCES companies(id)",
        "last_synced_at TIMESTAMP",
        "created_at TIMESTAMP DEFAULT NOW()",
        "updated_at TIMESTAMP DEFAULT NOW()",
        "INDEX (chatwoot_template_name), INDEX (company_id)"
    ],
    "analytics_events": [
        "id SERIAL PRIMARY KEY",
        "event_type VARCHAR(100) NOT NULL", # message_sent, message_delivered, message_read, contact_replied, etc.
        "entity_type VARCHAR(50)", # campaign, conversation, contact
        "entity_id INTEGER",
        "metadata JSONB",
        "timestamp TIMESTAMP DEFAULT NOW()",
        "company_id INTEGER REFERENCES companies(id)",
        "INDEX (event_type), INDEX (entity_type, entity_id), INDEX (timestamp)"
    ]
}

# APIs principales que necesitaremos implementar
backend_apis = {
    "Authentication": {
        "POST /api/auth/login": "Autenticación de usuarios",
        "POST /api/auth/register": "Registro de nuevos usuarios",
        "POST /api/auth/refresh": "Renovar token JWT",
        "POST /api/auth/logout": "Cerrar sesión"
    },
    "Dashboard": {
        "GET /api/dashboard/metrics": "Métricas principales del dashboard",
        "GET /api/dashboard/analytics/{period}": "Datos analíticos por período",
        "GET /api/dashboard/health": "Estado del sistema"
    },
    "Contacts": {
        "GET /api/contacts": "Listar contactos con filtros",
        "POST /api/contacts": "Crear nuevo contacto",
        "GET /api/contacts/{id}": "Obtener contacto específico",
        "PUT /api/contacts/{id}": "Actualizar contacto",
        "DELETE /api/contacts/{id}": "Eliminar contacto",
        "POST /api/contacts/import": "Importación masiva CSV/Excel",
        "POST /api/contacts/sync": "Sincronizar con Chatwoot"
    },
    "Campaigns": {
        "GET /api/campaigns": "Listar campañas",
        "POST /api/campaigns": "Crear nueva campaña", 
        "GET /api/campaigns/{id}": "Obtener campaña específica",
        "PUT /api/campaigns/{id}": "Actualizar campaña",
        "DELETE /api/campaigns/{id}": "Eliminar campaña",
        "POST /api/campaigns/{id}/execute": "Ejecutar campaña",
        "POST /api/campaigns/{id}/pause": "Pausar campaña",
        "GET /api/campaigns/{id}/metrics": "Métricas de campaña",
        "GET /api/campaigns/{id}/executions": "Estados de ejecución por contacto"
    },
    "Templates": {
        "GET /api/templates": "Listar plantillas WhatsApp",
        "POST /api/templates/sync": "Sincronizar desde Chatwoot/Meta",
        "GET /api/templates/{id}/preview": "Preview de plantilla con datos",
        "POST /api/templates/{id}/test": "Enviar mensaje de prueba"
    },
    "Conversations": {
        "GET /api/conversations": "Listar conversaciones",
        "GET /api/conversations/{id}": "Obtener conversación específica",
        "POST /api/conversations/{id}/messages": "Enviar mensaje",
        "PUT /api/conversations/{id}/assign": "Asignar agente",
        "POST /api/conversations/sync": "Sincronizar desde Chatwoot"
    },
    "Reports": {
        "GET /api/reports/campaigns": "Reporte de campañas",
        "GET /api/reports/contacts": "Reporte de contactos", 
        "GET /api/reports/conversations": "Reporte de conversaciones",
        "POST /api/reports/export": "Exportar reportes a Excel/PDF"
    },
    "Chatwoot_Integration": {
        "POST /api/chatwoot/webhook": "Webhook para eventos de Chatwoot",
        "POST /api/chatwoot/sync": "Sincronización manual con Chatwoot",
        "GET /api/chatwoot/health": "Verificar conexión con Chatwoot",
        "POST /api/chatwoot/test": "Probar configuración de Chatwoot"
    }
}

# Servicios backend principales
backend_services = {
    "ChatwootService": {
        "description": "Manejo de todas las llamadas a la API de Chatwoot",
        "methods": [
            "createContact(contactData)",
            "searchContact(phone)",
            "createConversation(contactId, inboxId)",
            "sendMessage(conversationId, messageData)",
            "sendWhatsAppTemplate(conversationId, templateData)",
            "getConversations(filters)",
            "syncTemplates()",
            "getAccountInfo()"
        ]
    },
    "CampaignService": {
        "description": "Motor de ejecución de campañas",
        "methods": [
            "executeCampaign(campaignId)",
            "pauseCampaign(campaignId)",
            "processBatch(contacts, template)",
            "updateProgress(campaignId, progress)",
            "handleExecutionResult(result)",
            "calculateMetrics(campaignId)"
        ]
    },
    "QueueService": {
        "description": "Sistema de colas para procesamiento asíncrono",
        "methods": [
            "addCampaignJob(campaignData)",
            "addSyncJob(syncType)",
            "processMessageQueue()",
            "handleFailedJobs()",
            "getQueueStats()"
        ]
    },
    "AnalyticsService": {
        "description": "Procesamiento y análisis de métricas",
        "methods": [
            "trackEvent(eventType, entityId, metadata)",
            "calculateDashboardMetrics(period)",
            "generateReport(reportType, filters)",
            "getConversionFunnel(campaignId)",
            "getPerformanceInsights()"
        ]
    }
}

print("✅ Arquitectura técnica definida")
print(f"📊 Stack: {len(tech_stack)} categorías tecnológicas")
print(f"🗄️ Base de datos: {len(database_schema)} tablas")
print(f"🔌 APIs: {sum(len(v) for v in backend_apis.values())} endpoints")
print(f"⚙️ Servicios: {len(backend_services)} servicios backend")

# Crear plan de desarrollo
development_phases = [
    {
        "phase": "Fase 1: Fundación",
        "duration": "1-2 semanas",
        "tasks": [
            "Setup Docker Compose con PostgreSQL + Redis",
            "Backend básico con Express + Prisma",
            "Sistema de autenticación JWT",
            "Integración básica con Chatwoot API",
            "Frontend con React + Material-UI",
            "Dashboard básico con métricas"
        ]
    },
    {
        "phase": "Fase 2: Core Features", 
        "duration": "2-3 semanas",
        "tasks": [
            "Gestión completa de contactos",
            "Sistema de campañas con wizard",
            "Motor de ejecución con colas",
            "Integración WhatsApp templates",
            "Real-time updates con Socket.IO",
            "Sistema de reportes básico"
        ]
    },
    {
        "phase": "Fase 3: Avanzado",
        "duration": "2-3 semanas", 
        "tasks": [
            "Analytics avanzado y dashboards",
            "Automatizaciones y triggers",
            "Multi-tenancy y roles",
            "API rate limiting avanzado",
            "Exportación de reportes",
            "Testing y documentación"
        ]
    },
    {
        "phase": "Fase 4: Producción",
        "duration": "1 semana",
        "tasks": [
            "Optimizaciones de performance",
            "Monitoring y logging",
            "Backup y recovery procedures",
            "Security hardening",
            "Deployment automation",
            "User acceptance testing"
        ]
    }
]

print(f"\n🚀 Plan de desarrollo: {len(development_phases)} fases")
for phase in development_phases:
    print(f"   • {phase['phase']}: {phase['duration']}")

tech_stack