// ChatwootService.js - Servicio para integración directa con Chatwoot API
// Implementación completa sin N8N

const axios = require('axios');
const { RateLimiter } = require('limiter');

class ChatwootAPIError extends Error {
  constructor(message, response = null, statusCode = null) {
    super(message);
    this.name = 'ChatwootAPIError';
    this.response = response;
    this.statusCode = statusCode;
  }
}

class ChatwootService {
  constructor(config) {
    this.baseUrl = config.baseUrl;
    this.accessToken = config.accessToken;
    this.whatsappInboxId = config.whatsappInboxId;
    this.accountId = this.extractAccountId(config.baseUrl);

    // Rate limiter para respetar límites de API
    this.rateLimiter = new RateLimiter({
      tokensPerInterval: 60,  // 60 requests
      interval: 'minute',     // per minute
      fireImmediately: true
    });

    // Configurar cliente HTTP con retry logic
    this.client = axios.create({
      baseURL: this.baseUrl,
      timeout: 30000,
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json',
        'User-Agent': 'WhatsApp-CRM/1.0.0'
      }
    });

    // Interceptor para retry automático
    this.setupRetryInterceptor();
    
    // Interceptor para logging
    this.setupLoggingInterceptor();
  }

  extractAccountId(baseUrl) {
    const match = baseUrl.match(/accounts\/(\d+)/);
    return match ? parseInt(match[1]) : null;
  }

  setupRetryInterceptor() {
    this.client.interceptors.response.use(
      (response) => response,
      async (error) => {
        const config = error.config;
        
        // Si no está configurado el retry, inicializarlo
        if (!config.__retryCount) {
          config.__retryCount = 0;
        }

        // Condiciones para retry
        const shouldRetry = (
          config.__retryCount < 3 && // Máximo 3 intentos
          error.response && 
          (
            error.response.status >= 500 || // Errores de servidor
            error.response.status === 429    // Rate limiting
          )
        );

        if (shouldRetry) {
          config.__retryCount += 1;
          
          // Delay exponencial: 1s, 2s, 4s
          const delay = Math.pow(2, config.__retryCount) * 1000;
          
          console.log(
            `Retrying Chatwoot API call (${config.__retryCount}/3) after ${delay}ms...`
          );
          
          await new Promise(resolve => setTimeout(resolve, delay));
          return this.client(config);
        }

        throw error;
      }
    );
  }

  setupLoggingInterceptor() {
    // Request logging
    this.client.interceptors.request.use(
      (config) => {
        console.log(`[Chatwoot API] ${config.method.toUpperCase()} ${config.url}`);
        return config;
      }
    );

    // Response logging
    this.client.interceptors.response.use(
      (response) => {
        console.log(
          `[Chatwoot API] ${response.status} ${response.config.method.toUpperCase()} ${response.config.url}`
        );
        return response;
      },
      (error) => {
        if (error.response) {
          console.error(
            `[Chatwoot API Error] ${error.response.status} ${error.config.method.toUpperCase()} ${error.config.url}:`,
            error.response.data
          );
        }
        return Promise.reject(error);
      }
    );
  }

  async makeRequest(method, endpoint, data = null) {
    try {
      // Esperar por rate limiter
      await this.rateLimiter.removeTokens(1);

      const config = {
        method,
        url: endpoint,
      };

      if (data) {
        config.data = data;
      }

      const response = await this.client(config);
      return response.data;
    } catch (error) {
      if (error.response) {
        throw new ChatwootAPIError(
          `Chatwoot API error: ${error.response.data.message || error.response.statusText}`,
          error.response.data,
          error.response.status
        );
      }
      throw new ChatwootAPIError(`Network error: ${error.message}`);
    }
  }

  // ============================================
  // CONTACT MANAGEMENT
  // ============================================

  async searchContact(phone) {
    try {
      // Limpiar número de teléfono
      const cleanPhone = this.cleanPhoneNumber(phone);
      
      const response = await this.makeRequest('GET', '/contacts/search', {
        params: { q: cleanPhone }
      });

      return response;
    } catch (error) {
      console.error('Error searching contact:', error.message);
      throw error;
    }
  }

  async createContact(contactData) {
    try {
      const payload = {
        inbox_id: this.whatsappInboxId,
        name: contactData.name || contactData.phone,
        phone_number: this.cleanPhoneNumber(contactData.phone),
        email: contactData.email,
        custom_attributes: contactData.customAttributes || {}
      };

      const response = await this.makeRequest('POST', '/contacts', payload);
      
      console.log(`✅ Contact created: ${contactData.name} (${contactData.phone})`);
      return response;
    } catch (error) {
      console.error('Error creating contact:', error.message);
      throw error;
    }
  }

  async updateContact(contactId, updateData) {
    try {
      const response = await this.makeRequest('PUT', `/contacts/${contactId}`, updateData);
      return response;
    } catch (error) {
      console.error('Error updating contact:', error.message);
      throw error;
    }
  }

  async getContact(contactId) {
    try {
      const response = await this.makeRequest('GET', `/contacts/${contactId}`);
      return response;
    } catch (error) {
      console.error('Error getting contact:', error.message);
      throw error;
    }
  }

  // ============================================
  // CONVERSATION MANAGEMENT
  // ============================================

  async createConversation(contactId, sourceId = null) {
    try {
      const payload = {
        inbox_id: this.whatsappInboxId,
        contact_id: contactId,
        source_id: sourceId || `whatsapp-${Date.now()}`, // Generar source_id único
        status: 'open'
      };

      const response = await this.makeRequest('POST', '/conversations', payload);
      
      console.log(`✅ Conversation created: ID ${response.id} for contact ${contactId}`);
      return response;
    } catch (error) {
      console.error('Error creating conversation:', error.message);
      throw error;
    }
  }

  async getConversations(filters = {}) {
    try {
      const params = {
        status: filters.status || 'all',
        assignee_type: filters.assigneeType || 'all',
        page: filters.page || 1,
        ...filters
      };

      const response = await this.makeRequest('GET', '/conversations', { params });
      return response;
    } catch (error) {
      console.error('Error getting conversations:', error.message);
      throw error;
    }
  }

  async getConversation(conversationId) {
    try {
      const response = await this.makeRequest('GET', `/conversations/${conversationId}`);
      return response;
    } catch (error) {
      console.error('Error getting conversation:', error.message);
      throw error;
    }
  }

  // ============================================
  // WHATSAPP MESSAGE SENDING
  // ============================================

  async sendWhatsAppTemplate(conversationId, templateData) {
    try {
      const payload = {
        content: templateData.content,
        message_type: 'outgoing',
        template_params: {
          name: templateData.name,
          category: templateData.category,
          language: templateData.language || 'es_MX',
          processed_params: templateData.processedParams || {}
        }
      };

      // Si hay parámetros de header (imagen, video, etc.)
      if (templateData.headerParams) {
        payload.template_params.processed_params.header = templateData.headerParams;
      }

      // Si hay parámetros de body (variables del mensaje)
      if (templateData.bodyParams) {
        payload.template_params.processed_params.body = templateData.bodyParams;
      }

      // Si hay parámetros de buttons
      if (templateData.buttonParams) {
        payload.template_params.processed_params.button = templateData.buttonParams;
      }

      const response = await this.makeRequest(
        'POST', 
        `/conversations/${conversationId}/messages`, 
        payload
      );

      console.log(
        `✅ WhatsApp template sent: ${templateData.name} to conversation ${conversationId}`
      );
      
      return response;
    } catch (error) {
      console.error('Error sending WhatsApp template:', error.message);
      throw error;
    }
  }

  async sendTextMessage(conversationId, content) {
    try {
      const payload = {
        content: content,
        message_type: 'outgoing',
        content_type: 'text'
      };

      const response = await this.makeRequest(
        'POST',
        `/conversations/${conversationId}/messages`,
        payload
      );

      console.log(`✅ Text message sent to conversation ${conversationId}`);
      return response;
    } catch (error) {
      console.error('Error sending text message:', error.message);
      throw error;
    }
  }

  // ============================================
  // LABELS AND ORGANIZATION
  // ============================================

  async addLabelsToConversation(conversationId, labels) {
    try {
      const payload = {
        labels: Array.isArray(labels) ? labels : [labels]
      };

      const response = await this.makeRequest(
        'POST',
        `/conversations/${conversationId}/labels`,
        payload
      );

      console.log(`✅ Labels added to conversation ${conversationId}: ${labels.join(', ')}`);
      return response;
    } catch (error) {
      console.error('Error adding labels:', error.message);
      throw error;
    }
  }

  async assignConversation(conversationId, agentId) {
    try {
      const payload = {
        assignee_id: agentId
      };

      const response = await this.makeRequest(
        'POST',
        `/conversations/${conversationId}/assignments`,
        payload
      );

      console.log(`✅ Conversation ${conversationId} assigned to agent ${agentId}`);
      return response;
    } catch (error) {
      console.error('Error assigning conversation:', error.message);
      throw error;
    }
  }

  // ============================================
  // TEMPLATES MANAGEMENT
  // ============================================

  async getWhatsAppTemplates() {
    try {
      // Este endpoint puede variar dependiendo de tu configuración de Chatwoot
      const response = await this.makeRequest('GET', `/inboxes/${this.whatsappInboxId}/whatsapp_templates`);
      return response;
    } catch (error) {
      console.error('Error getting WhatsApp templates:', error.message);
      throw error;
    }
  }

  async syncWhatsAppTemplates() {
    try {
      // Trigger manual sync de templates desde Meta
      const response = await this.makeRequest('POST', `/inboxes/${this.whatsappInboxId}/whatsapp_templates/sync`);
      console.log('✅ WhatsApp templates synced');
      return response;
    } catch (error) {
      console.error('Error syncing WhatsApp templates:', error.message);
      throw error;
    }
  }

  // ============================================
  // ANALYTICS AND REPORTING  
  // ============================================

  async getAccountInfo() {
    try {
      // Obtener información de la cuenta
      const response = await this.makeRequest('GET', '');
      return response;
    } catch (error) {
      console.error('Error getting account info:', error.message);
      throw error;
    }
  }

  async getConversationMetrics(filters = {}) {
    try {
      const params = {
        type: 'account',
        since: filters.since || this.getDateDaysAgo(30),
        until: filters.until || new Date().toISOString(),
        ...filters
      };

      const response = await this.makeRequest('GET', '/reports', { params });
      return response;
    } catch (error) {
      console.error('Error getting conversation metrics:', error.message);
      throw error;
    }
  }

  // ============================================
  // UTILITY METHODS
  // ============================================

  cleanPhoneNumber(phone) {
    // Limpiar número de teléfono para formato internacional
    let cleaned = phone.replace(/[^\d+]/g, '');
    
    // Si no empieza con +, agregar código de país (México por defecto)
    if (!cleaned.startsWith('+')) {
      if (cleaned.length === 10) {
        cleaned = '+52' + cleaned;
      } else if (cleaned.length === 12 && cleaned.startsWith('52')) {
        cleaned = '+' + cleaned;
      }
    }
    
    return cleaned;
  }

  getDateDaysAgo(days) {
    const date = new Date();
    date.setDate(date.getDate() - days);
    return date.toISOString();
  }

  // ============================================
  // CAMPAIGN EXECUTION METHODS
  // ============================================

  async executeCampaignForContact(contact, template, campaignId) {
    try {
      console.log(`📱 Processing campaign for ${contact.name} (${contact.phone})`);

      // 1. Buscar contacto existente
      let chatwootContact = await this.searchContact(contact.phone);
      
      if (!chatwootContact || chatwootContact.payload.length === 0) {
        // 2. Crear contacto si no existe
        chatwootContact = await this.createContact(contact);
        chatwootContact = { payload: [{ contact: chatwootContact.payload.contact }] };
      }

      const contactData = chatwootContact.payload[0].contact;

      // 3. Crear conversación
      const conversation = await this.createConversation(
        contactData.id,
        `campaign-${campaignId}-${Date.now()}`
      );

      // 4. Preparar datos de la plantilla
      const templateData = this.prepareTemplateData(template, contact);

      // 5. Enviar template de WhatsApp
      const message = await this.sendWhatsAppTemplate(conversation.id, templateData);

      // 6. Agregar etiquetas de campaña
      await this.addLabelsToConversation(conversation.id, [`campaign-${campaignId}`, template.name]);

      return {
        success: true,
        contact: contactData,
        conversation: conversation,
        message: message,
        timestamp: new Date()
      };

    } catch (error) {
      console.error(`❌ Campaign execution failed for ${contact.phone}:`, error.message);
      
      return {
        success: false,
        contact: contact,
        error: error.message,
        timestamp: new Date()
      };
    }
  }

  prepareTemplateData(template, contact) {
    const templateData = {
      name: template.name,
      category: template.category,
      language: template.language || 'es_MX',
      content: template.content || `Sending template: ${template.name}`,
      processedParams: {}
    };

    // Procesar parámetros del header (imágenes, videos, etc.)
    if (template.components) {
      template.components.forEach(component => {
        switch (component.type) {
          case 'HEADER':
            if (component.format === 'IMAGE' && contact.imageUrl) {
              templateData.processedParams.header = {
                media_type: 'image',
                media_url: contact.imageUrl
              };
            }
            break;

          case 'BODY':
            // Reemplazar variables en el texto del cuerpo
            if (component.text && component.example) {
              const bodyParams = this.extractBodyParams(component.text, contact);
              if (bodyParams.length > 0) {
                templateData.processedParams.body = bodyParams;
              }
            }
            break;

          case 'BUTTONS':
            // Procesar botones dinámicos si es necesario
            if (component.buttons) {
              const buttonParams = this.extractButtonParams(component.buttons, contact);
              if (buttonParams.length > 0) {
                templateData.processedParams.button = buttonParams;
              }
            }
            break;
        }
      });
    }

    return templateData;
  }

  extractBodyParams(bodyText, contact) {
    const params = [];
    
    // Variables comunes que podemos reemplazar
    const variables = {
      '{{1}}': contact.name || contact.phone,
      '{{2}}': contact.customAttributes?.appointment_date || 'fecha por confirmar',
      '{{3}}': contact.customAttributes?.appointment_time || 'hora por confirmar',
      '{{4}}': contact.customAttributes?.product_name || 'producto',
      '{{5}}': contact.customAttributes?.discount_code || 'DESCUENTO10'
    };

    // Encontrar todas las variables {{n}} y construir array de parámetros
    const matches = bodyText.match(/\{\{(\d+)\}\}/g);
    if (matches) {
      matches.forEach(match => {
        const value = variables[match] || match; // Mantener original si no encontramos reemplazo
        params.push(value);
      });
    }

    return params;
  }

  extractButtonParams(buttons, contact) {
    const params = [];
    
    buttons.forEach((button, index) => {
      if (button.type === 'URL' && button.url && button.url.includes('{{')) {
        // URL dinámica - reemplazar variables
        let dynamicUrl = button.url;
        dynamicUrl = dynamicUrl.replace('{{contact_id}}', contact.id || '');
        dynamicUrl = dynamicUrl.replace('{{phone}}', contact.phone || '');
        params.push(dynamicUrl);
      }
    });

    return params;
  }

  // ============================================
  // HEALTH CHECK
  // ============================================

  async healthCheck() {
    try {
      const start = Date.now();
      await this.getAccountInfo();
      const responseTime = Date.now() - start;

      return {
        status: 'healthy',
        responseTime: `${responseTime}ms`,
        timestamp: new Date(),
        baseUrl: this.baseUrl,
        accountId: this.accountId
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        error: error.message,
        timestamp: new Date(),
        baseUrl: this.baseUrl
      };
    }
  }
}

module.exports = { ChatwootService, ChatwootAPIError };