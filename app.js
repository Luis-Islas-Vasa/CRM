// WhatsApp CRM - Powered by Chatwoot - Application Logic
class WhatsAppCRM {
  constructor() {
    this.data = this.loadAppData();
    this.currentSection = 'dashboard';
    this.currentWizardStep = 1;
    this.charts = {};
    this.intervals = {};
    
    this.init();
  }

  loadAppData() {
    return {
      user: {
        id: 1,
        name: "Luis Islas",
        email: "luis@orquestra.xyz",
        role: "Admin",
        avatar: "https://ui-avatars.io/api/?name=Luis+Islas&background=25D366&color=fff",
        company: "Orquestra",
        timezone: "America/Mexico_City"
      },
      chatwootConfig: {
        baseUrl: "https://chatwoot.orquestra.xyz/api/v1/accounts/1",
        accessToken: "your-access-token",
        status: "connected",
        lastSync: "2024-11-29T11:15:00Z",
        whatsappInboxId: 2,
        rateLimits: {
          current: 45,
          limit: 1000,
          resetTime: "2024-11-29T12:00:00Z"
        }
      },
      dashboardMetrics: {
        totalConversations: 2847,
        activeConversations: 89,
        responseRate: 87.5,
        avgResponseTime: "2.4 min",
        conversionRate: 12.8,
        todayMessages: 234,
        weeklyGrowth: 15.3,
        topPerformingTemplate: "welcome_offer_v2"
      },
      campaigns: [
        {
          id: 1,
          name: "Black Friday 2024 - Curso Volumetría",
          status: "completed",
          type: "promotional",
          template: "curso_volumetria_sep_meison_v2",
          audience: "Leads Interesados",
          created: "2024-11-25T09:00:00Z",
          executed: "2024-11-25T10:00:00Z",
          metrics: {
            sent: 1250,
            delivered: 1180,
            read: 890,
            replied: 142,
            converted: 67,
            deliveryRate: 94.4,
            responseRate: 11.4,
            conversionRate: 5.4
          }
        },
        {
          id: 2,
          name: "Recordatorio Citas Diciembre",
          status: "running",
          type: "transactional",
          template: "appointment_reminder_v1",
          audience: "Pacientes con Citas",
          created: "2024-11-29T08:00:00Z",
          executed: "2024-11-29T10:30:00Z",
          progress: {
            current: 45,
            total: 120,
            percentage: 37.5,
            eta: "2024-11-29T11:45:00Z"
          },
          metrics: {
            sent: 45,
            delivered: 43,
            read: 32,
            replied: 8
          }
        },
        {
          id: 3,
          name: "Bienvenida Nuevos Leads Q4",
          status: "scheduled",
          type: "nurturing",
          template: "welcome_new_leads_v3",
          audience: "Leads Últimos 7 Días",
          scheduledFor: "2024-11-30T14:00:00Z",
          estimatedReach: 89
        }
      ],
      contacts: [
        {
          id: 1,
          name: "María González Hernández",
          phone: "+52155123456789",
          email: "maria.gonzalez@email.com",
          source: "Website Form",
          tags: ["VIP", "Curso Volumetría", "Black Friday"],
          status: "active",
          leadScore: 85,
          lastInteraction: "2024-11-28T16:30:00Z",
          conversationCount: 5,
          conversionEvents: 2,
          customAttributes: {
            profession: "Arquitecta",
            interests: ["Diseño", "CAD"],
            location: "Ciudad de México"
          }
        },
        {
          id: 2,
          name: "Carlos Mendoza Silva",
          phone: "+52155987654321",
          email: "carlos.mendoza@email.com",
          source: "Facebook Ads",
          tags: ["Nuevo Lead", "Interesado"],
          status: "active",
          leadScore: 62,
          lastInteraction: "2024-11-29T09:15:00Z",
          conversationCount: 2,
          customAttributes: {
            profession: "Ingeniero",
            company: "Constructora ABC",
            location: "Guadalajara"
          }
        },
        {
          id: 3,
          name: "Ana López Rivera",
          phone: "+52155555444333",
          email: "ana.lopez@email.com",
          source: "Google Ads",
          tags: ["Arquitectura", "Potencial"],
          status: "active",
          leadScore: 72,
          lastInteraction: "2024-11-27T14:20:00Z",
          conversationCount: 3,
          customAttributes: {
            profession: "Diseñadora",
            company: "Estudio López",
            location: "Monterrey"
          }
        }
      ],
      templates: [
        {
          id: 1,
          name: "curso_volumetria_sep_meison_v2",
          category: "MARKETING",
          language: "es_MX",
          status: "APPROVED",
          components: [
            {
              type: "HEADER",
              format: "IMAGE",
              example: {
                header_handle: ["https://example.com/curso-header.jpg"]
              }
            },
            {
              type: "BODY",
              text: "¡Hola {{1}}! 🎓 Te invitamos a nuestro curso de Volumetría. Aprende técnicas avanzadas de diseño 3D. ¡Cupos limitados!",
              example: {
                body_text: [["María"]]
              }
            },
            {
              type: "BUTTONS",
              buttons: [
                {
                  type: "URL",
                  text: "Ver Detalles",
                  url: "https://meison.edu.mx/curso-volumetria"
                },
                {
                  type: "PHONE_NUMBER",
                  text: "Llamar Ahora",
                  phone_number: "+525512345678"
                }
              ]
            }
          ],
          usage: {
            sent: 1250,
            delivered: 1180,
            responseRate: 11.4
          },
          lastUsed: "2024-11-25T10:00:00Z"
        },
        {
          id: 2,
          name: "appointment_reminder_v1",
          category: "UTILITY",
          language: "es_MX",
          status: "APPROVED",
          components: [
            {
              type: "BODY",
              text: "Hola {{1}}, te recordamos tu cita programada para {{2}} a las {{3}}. Por favor confirma tu asistencia.",
              example: {
                body_text: [["María", "mañana", "10:00 AM"]]
              }
            },
            {
              type: "BUTTONS",
              buttons: [
                {
                  type: "QUICK_REPLY",
                  text: "✅ Confirmar"
                },
                {
                  type: "QUICK_REPLY", 
                  text: "📅 Reagendar"
                }
              ]
            }
          ],
          usage: {
            sent: 567,
            delivered: 551,
            responseRate: 78.2
          },
          lastUsed: "2024-11-29T10:30:00Z"
        }
      ],
      conversations: [
        {
          id: 1,
          contact: {
            name: "María González",
            phone: "+52155123456789"
          },
          status: "open",
          assignedAgent: "Luis Islas",
          lastMessage: {
            content: "Perfecto, me interesa el curso. ¿Cuándo inicia?",
            timestamp: "2024-11-28T16:30:00Z",
            type: "incoming"
          },
          responseTime: "1.2 min",
          messagesCount: 8,
          labels: ["curso_volumetria", "hot_lead"]
        },
        {
          id: 2,
          contact: {
            name: "Carlos Mendoza",
            phone: "+52155987654321"
          },
          status: "pending",
          assignedAgent: null,
          lastMessage: {
            content: "Hola, vi su promoción en Facebook",
            timestamp: "2024-11-29T09:15:00Z",
            type: "incoming"
          },
          messagesCount: 1,
          labels: ["new_lead", "facebook"]
        }
      ],
      analytics: {
        dailyStats: [
          {"date": "2024-11-23", "sent": 450, "delivered": 428, "responded": 89},
          {"date": "2024-11-24", "sent": 620, "delivered": 591, "responded": 127},
          {"date": "2024-11-25", "sent": 1250, "delivered": 1180, "responded": 142},
          {"date": "2024-11-26", "sent": 380, "delivered": 365, "responded": 78},
          {"date": "2024-11-27", "sent": 290, "delivered": 278, "responded": 45},
          {"date": "2024-11-28", "sent": 520, "delivered": 495, "responded": 98},
          {"date": "2024-11-29", "sent": 180, "delivered": 172, "responded": 32}
        ],
        channelDistribution: {
          whatsapp: 85.2,
          email: 10.1,
          webchat: 4.7
        },
        responseTimeDistribution: {
          under_1min: 45,
          1_to_5min: 35,
          5_to_30min: 15,
          over_30min: 5
        },
        conversionFunnel: [
          {"stage": "Message Sent", "count": 3690, "rate": 100},
          {"stage": "Delivered", "count": 3501, "rate": 94.9},
          {"stage": "Read", "count": 2630, "rate": 75.1},
          {"stage": "Replied", "count": 611, "rate": 23.2},
          {"stage": "Converted", "count": 158, "rate": 25.9}
        ]
      },
      systemHealth: {
        chatwootApi: {
          status: "healthy",
          responseTime: "120ms",
          lastCheck: "2024-11-29T11:15:00Z"
        },
        whatsappApi: {
          status: "healthy", 
          rateLimitUsed: "45/1000",
          qualityRating: "HIGH"
        },
        database: {
          status: "healthy",
          connections: "8/20",
          queryTime: "45ms"
        }
      }
    };
  }

  init() {
    console.log('🚀 Inicializando WhatsApp CRM...');
    
    // Wait for DOM to be fully ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.initializeApp());
    } else {
      this.initializeApp();
    }
  }

  initializeApp() {
    this.initializeNavigation();
    this.initializeEventListeners();
    this.updateHealthIndicators();
    
    // Load dashboard after a small delay to ensure all elements are ready
    setTimeout(() => {
      this.loadDashboard();
      this.startRealTimeUpdates();
    }, 100);
  }

  // ===============================
  // NAVIGATION - FIXED
  // ===============================
  initializeNavigation() {
    console.log('🧭 Inicializando navegación...');
    
    const navLinks = document.querySelectorAll('.nav__link');
    console.log(`Encontrados ${navLinks.length} enlaces de navegación`);
    
    navLinks.forEach((link, index) => {
      const section = link.getAttribute('data-section');
      console.log(`Configurando enlace ${index}: ${section}`);
      
      // Remove any existing listeners
      link.removeEventListener('click', this.handleNavigation);
      
      // Add new listener with proper binding
      link.addEventListener('click', (e) => {
        e.preventDefault();
        console.log(`Click en navegación: ${section}`);
        this.navigateToSection(section);
      });
    });
  }

  navigateToSection(sectionName) {
    console.log(`📍 Navegando a: ${sectionName}`);
    
    // Update active nav
    document.querySelectorAll('.nav__link').forEach(link => {
      link.classList.remove('nav__link--active');
      if (link.getAttribute('data-section') === sectionName) {
        link.classList.add('nav__link--active');
      }
    });

    // Update active section
    document.querySelectorAll('.section').forEach(section => {
      section.classList.remove('section--active');
      if (section.id === sectionName) {
        section.classList.add('section--active');
        section.style.display = 'block';
      } else {
        section.style.display = 'none';
      }
    });

    this.currentSection = sectionName;

    // Load section data with proper error handling
    try {
      switch(sectionName) {
        case 'dashboard':
          this.loadDashboard();
          break;
        case 'campaigns':
          this.loadCampaigns();
          break;
        case 'contacts':
          this.loadContacts();
          break;
        case 'conversations':
          this.loadConversations();
          break;
        case 'templates':
          this.loadTemplates();
          break;
        case 'reports':
          this.loadReports();
          break;
        case 'settings':
          this.loadSettings();
          break;
        case 'users':
          this.loadUsers();
          break;
        default:
          console.warn(`Sección desconocida: ${sectionName}`);
      }
    } catch (error) {
      console.error(`Error cargando sección ${sectionName}:`, error);
    }
  }

  // ===============================
  // EVENT LISTENERS - FIXED
  // ===============================
  initializeEventListeners() {
    console.log('🎯 Inicializando event listeners...');
    
    // Header buttons with proper error handling
    this.addEventListeners({
      'configBtn': () => this.navigateToSection('settings'),
      'notificationsBtn': () => this.showNotifications(),
      'refreshDashboard': () => this.refreshDashboard(),
      'quickCampaign': () => this.showCampaignModal(),
      'createCampaign': () => this.showCampaignModal(),
      'addContact': () => this.showContactModal(),
      'importContacts': () => this.importContacts(),
      'exportContacts': () => this.exportContacts(),
      'refreshConversations': () => this.loadConversations(),
      'syncTemplates': () => this.syncTemplates(),
      'createTemplate': () => this.createTemplate(),
      'exportReport': () => this.exportReport(),
      'customReport': () => this.customReport(),
      'addUser': () => this.addUser()
    });

    // Modal listeners
    this.initializeModalListeners();
    
    // Campaign wizard
    this.initializeCampaignWizard();
    
    // Period selector
    this.initializePeriodSelector();
    
    // Filter listeners
    this.initializeFilters();
    
    console.log('✅ Event listeners inicializados');
  }

  addEventListeners(listeners) {
    Object.entries(listeners).forEach(([id, handler]) => {
      const element = document.getElementById(id);
      if (element) {
        console.log(`✅ Event listener agregado para: ${id}`);
        element.removeEventListener('click', handler); // Remove existing
        element.addEventListener('click', handler);
      } else {
        console.warn(`❌ Elemento no encontrado: ${id}`);
      }
    });
  }

  initializeModalListeners() {
    console.log('🪟 Inicializando modals...');
    
    // Campaign modal
    this.addEventListeners({
      'closeCampaignModal': () => this.hideModal('campaignModal'),
      'cancelCampaign': () => this.hideModal('campaignModal'),
      'closeContactModal': () => this.hideModal('contactModal'),
      'cancelContact': () => this.hideModal('contactModal'),
      'saveContact': () => this.saveContact()
    });

    // Backdrop listeners
    document.querySelectorAll('.modal__backdrop').forEach(backdrop => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) {
          const modal = backdrop.closest('.modal');
          if (modal) {
            this.hideModal(modal.id);
          }
        }
      });
    });
  }

  initializeCampaignWizard() {
    this.addEventListeners({
      'wizardNext': () => this.nextWizardStep(),
      'wizardPrevious': () => this.previousWizardStep(),
      'launchCampaign': () => this.launchCampaign()
    });

    // Step navigation
    document.querySelectorAll('.wizard-step').forEach(step => {
      step.addEventListener('click', () => {
        const stepNumber = parseInt(step.getAttribute('data-step'));
        this.goToWizardStep(stepNumber);
      });
    });

    // Send type radio buttons
    document.querySelectorAll('input[name="sendType"]').forEach(radio => {
      radio.addEventListener('change', (e) => {
        const scheduledDateTime = document.getElementById('scheduledDateTime');
        if (scheduledDateTime) {
          scheduledDateTime.style.display = e.target.value === 'scheduled' ? 'block' : 'none';
        }
      });
    });
  }

  initializePeriodSelector() {
    document.querySelectorAll('.period-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.period-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        
        const period = e.target.getAttribute('data-period');
        this.updateReportsPeriod(period);
      });
    });
  }

  initializeFilters() {
    const filters = [
      'campaignStatusFilter',
      'campaignTypeFilter', 
      'campaignSearch',
      'templateCategoryFilter',
      'templateStatusFilter',
      'templateSearch',
      'conversationFilter',
      'contactSearch'
    ];

    filters.forEach(filterId => {
      const element = document.getElementById(filterId);
      if (element) {
        element.addEventListener('change', () => this.applyFilters());
        element.addEventListener('input', () => this.applyFilters());
      }
    });
  }

  // ===============================
  // DASHBOARD - FIXED CHARTS
  // ===============================
  loadDashboard() {
    console.log('📊 Cargando Dashboard...');
    this.updateDashboardKPIs();
    
    // Create charts with delay to ensure Canvas elements exist
    setTimeout(() => {
      this.createActivityChart();
      this.createChannelChart();
    }, 200);
    
    this.updateRealTimeMetrics();
    this.loadActiveAlerts();
    this.loadActiveCampaigns();
  }

  updateDashboardKPIs() {
    console.log('📈 Actualizando KPIs...');
    
    const metrics = this.data.dashboardMetrics;
    
    // Find KPI elements using multiple selectors
    const kpiElements = {
      totalConversations: document.querySelector('.kpi-card .kpi-value'),
      responseRate: document.querySelectorAll('.kpi-card .kpi-value')[1],
      avgResponseTime: document.querySelectorAll('.kpi-card .kpi-value')[2],
      conversionRate: document.querySelectorAll('.kpi-card .kpi-value')[3]
    };
    
    // Update values directly
    if (kpiElements.totalConversations) {
      kpiElements.totalConversations.textContent = metrics.totalConversations.toLocaleString();
    }
    
    if (kpiElements.responseRate) {
      kpiElements.responseRate.textContent = metrics.responseRate + '%';
    }
    
    if (kpiElements.avgResponseTime) {
      kpiElements.avgResponseTime.textContent = metrics.avgResponseTime;
    }
    
    if (kpiElements.conversionRate) {
      kpiElements.conversionRate.textContent = metrics.conversionRate + '%';
    }
  }

  createActivityChart() {
    const ctx = document.getElementById('activityChart');
    if (!ctx) {
      console.warn('❌ Canvas activityChart no encontrado');
      return;
    }

    console.log('📊 Creando gráfico de actividad...');

    if (this.charts.activity) {
      this.charts.activity.destroy();
    }

    try {
      const labels = this.data.analytics.dailyStats.map(stat => {
        const date = new Date(stat.date);
        return date.toLocaleDateString('es-ES', { month: 'short', day: 'numeric' });
      });

      this.charts.activity = new Chart(ctx, {
        type: 'line',
        data: {
          labels: labels,
          datasets: [
            {
              label: 'Enviados',
              data: this.data.analytics.dailyStats.map(stat => stat.sent),
              borderColor: '#1FB8CD',
              backgroundColor: 'rgba(31, 184, 205, 0.1)',
              borderWidth: 3,
              fill: true,
              tension: 0.4,
              pointBackgroundColor: '#1FB8CD',
              pointBorderColor: '#1FB8CD',
              pointRadius: 4,
              pointHoverRadius: 6
            },
            {
              label: 'Entregados',
              data: this.data.analytics.dailyStats.map(stat => stat.delivered),
              borderColor: '#FFC185',
              backgroundColor: 'rgba(255, 193, 133, 0.1)',
              borderWidth: 3,
              fill: true,
              tension: 0.4,
              pointBackgroundColor: '#FFC185',
              pointBorderColor: '#FFC185',
              pointRadius: 4,
              pointHoverRadius: 6
            },
            {
              label: 'Respondieron',
              data: this.data.analytics.dailyStats.map(stat => stat.responded),
              borderColor: '#B4413C',
              backgroundColor: 'rgba(180, 65, 60, 0.1)',
              borderWidth: 3,
              fill: true,
              tension: 0.4,
              pointBackgroundColor: '#B4413C',
              pointBorderColor: '#B4413C',
              pointRadius: 4,
              pointHoverRadius: 6
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'top',
              labels: {
                usePointStyle: true,
                padding: 20
              }
            },
            tooltip: {
              mode: 'index',
              intersect: false,
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
              titleColor: '#fff',
              bodyColor: '#fff'
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                callback: function(value) {
                  return value.toLocaleString();
                }
              }
            }
          }
        }
      });
      
      console.log('✅ Gráfico de actividad creado exitosamente');
    } catch (error) {
      console.error('❌ Error creando gráfico de actividad:', error);
    }
  }

  createChannelChart() {
    const ctx = document.getElementById('channelChart');
    if (!ctx) {
      console.warn('❌ Canvas channelChart no encontrado');
      return;
    }

    console.log('📊 Creando gráfico de canales...');

    if (this.charts.channel) {
      this.charts.channel.destroy();
    }

    try {
      const data = this.data.analytics.channelDistribution;

      this.charts.channel = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: ['WhatsApp', 'Email', 'Webchat'],
          datasets: [{
            data: [data.whatsapp, data.email, data.webchat],
            backgroundColor: ['#25D366', '#FFC185', '#1FB8CD'],
            borderWidth: 0,
            hoverOffset: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                usePointStyle: true,
                padding: 20
              }
            },
            tooltip: {
              callbacks: {
                label: function(context) {
                  return context.label + ': ' + context.parsed + '%';
                }
              }
            }
          }
        }
      });
      
      console.log('✅ Gráfico de canales creado exitosamente');
    } catch (error) {
      console.error('❌ Error creando gráfico de canales:', error);
    }
  }

  updateRealTimeMetrics() {
    const elements = {
      'activeConversations': this.data.dashboardMetrics.activeConversations,
      'messageQueue': Math.floor(Math.random() * 20) + 5,
      'todayMessages': this.data.dashboardMetrics.todayMessages,
      'templateStatus': '5 Activas'
    };

    Object.entries(elements).forEach(([id, value]) => {
      const element = document.getElementById(id);
      if (element) {
        element.textContent = value;
        element.classList.add('pulse');
        setTimeout(() => element.classList.remove('pulse'), 2000);
      }
    });
  }

  loadActiveAlerts() {
    const alertsList = document.getElementById('alertsList');
    if (!alertsList) return;

    const alerts = [
      {
        type: 'info',
        icon: '📊',
        title: 'Campaña completada',
        message: 'Black Friday 2024 - 1,250 mensajes enviados exitosamente',
        time: 'hace 2h'
      },
      {
        type: 'warning', 
        icon: '⚠️',
        title: 'Rate limit alcanzando límite',
        message: `${this.data.chatwootConfig.rateLimits.current}/${this.data.chatwootConfig.rateLimits.limit} mensajes utilizados`,
        time: 'hace 5m'
      }
    ];

    alertsList.innerHTML = alerts.map(alert => `
      <div class="alert alert--${alert.type}">
        <span class="alert-icon">${alert.icon}</span>
        <div class="alert-content">
          <strong>${alert.title}</strong>
          <p>${alert.message}</p>
        </div>
        <span class="alert-time">${alert.time}</span>
      </div>
    `).join('');
  }

  loadActiveCampaigns() {
    const container = document.getElementById('activeCampaigns');
    if (!container) return;

    const runningCampaigns = this.data.campaigns.filter(c => c.status === 'running');
    
    container.innerHTML = runningCampaigns.map(campaign => `
      <div class="campaign-item campaign-item--running">
        <div class="campaign-info">
          <h5>${campaign.name}</h5>
          <p>${campaign.progress.current}/${campaign.progress.total} mensajes enviados</p>
        </div>
        <div class="campaign-progress">
          <div class="progress-bar">
            <div class="progress-fill" style="width: ${campaign.progress.percentage}%"></div>
          </div>
          <span class="progress-text">${campaign.progress.percentage}%</span>
        </div>
      </div>
    `).join('');
  }

  // ===============================
  // CAMPAIGNS
  // ===============================
  loadCampaigns() {
    console.log('🚀 Cargando Campañas...');
    this.renderCampaigns();
  }

  renderCampaigns() {
    const container = document.getElementById('campaignsGrid');
    if (!container) {
      console.warn('❌ Container campaignsGrid no encontrado');
      return;
    }

    console.log('📋 Renderizando campañas...');

    container.innerHTML = this.data.campaigns.map(campaign => {
      const statusClass = this.getCampaignStatusClass(campaign.status);
      const statusText = this.getCampaignStatusText(campaign.status);
      
      return `
        <div class="campaign-card fade-in">
          <div class="campaign-header">
            <div>
              <h4 class="campaign-title">${campaign.name}</h4>
              <p class="campaign-type">${campaign.type}</p>
            </div>
            <span class="status status--${statusClass}">${statusText}</span>
          </div>
          
          ${campaign.metrics ? `
            <div class="campaign-metrics">
              <div class="campaign-metric">
                <span class="metric-number">${campaign.metrics.sent.toLocaleString()}</span>
                <span class="metric-text">Enviados</span>
              </div>
              <div class="campaign-metric">
                <span class="metric-number">${campaign.metrics.deliveryRate}%</span>
                <span class="metric-text">Entregados</span>
              </div>
              <div class="campaign-metric">
                <span class="metric-number">${campaign.metrics.responseRate}%</span>
                <span class="metric-text">Respuesta</span>
              </div>
              <div class="campaign-metric">
                <span class="metric-number">${campaign.metrics.conversionRate}%</span>
                <span class="metric-text">Conversión</span>
              </div>
            </div>
          ` : ''}
          
          ${campaign.progress ? `
            <div class="campaign-progress">
              <div class="progress-bar">
                <div class="progress-fill" style="width: ${campaign.progress.percentage}%"></div>
              </div>
              <span class="progress-text">${campaign.progress.current}/${campaign.progress.total} (${campaign.progress.percentage}%)</span>
            </div>
          ` : ''}
          
          <div class="card__footer" style="margin-top: var(--space-16); padding-top: var(--space-16); border-top: 1px solid var(--color-border);">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <small style="color: var(--color-text-secondary);">
                ${campaign.executed ? `Ejecutada: ${this.formatDateTime(campaign.executed)}` : 
                  campaign.scheduledFor ? `Programada: ${this.formatDateTime(campaign.scheduledFor)}` :
                  `Creada: ${this.formatDateTime(campaign.created)}`}
              </small>
              <div style="display: flex; gap: var(--space-8);">
                ${campaign.status === 'running' ? 
                  '<button class="btn btn--secondary btn--sm">⏸️ Pausar</button>' :
                  campaign.status === 'draft' ? 
                  '<button class="btn btn--primary btn--sm">▶️ Ejecutar</button>' :
                  '<button class="btn btn--secondary btn--sm">👁️ Ver</button>'
                }
                <button class="btn btn--secondary btn--sm">⚙️</button>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');
    
    console.log('✅ Campañas renderizadas exitosamente');
  }

  getCampaignStatusClass(status) {
    const statusMap = {
      'running': 'info',
      'completed': 'success', 
      'scheduled': 'warning',
      'draft': 'info',
      'paused': 'warning',
      'failed': 'error'
    };
    return statusMap[status] || 'info';
  }

  getCampaignStatusText(status) {
    const statusMap = {
      'running': 'En Ejecución',
      'completed': 'Completada',
      'scheduled': 'Programada', 
      'draft': 'Borrador',
      'paused': 'Pausada',
      'failed': 'Fallida'
    };
    return statusMap[status] || status;
  }

  // ===============================
  // CONTACTS
  // ===============================
  loadContacts() {
    console.log('📱 Cargando Contactos...');
    this.renderContactsTable();
  }

  renderContactsTable() {
    const tbody = document.getElementById('contactsTableBody');
    if (!tbody) {
      console.warn('❌ Tabla de contactos no encontrada');
      return;
    }

    console.log('📋 Renderizando tabla de contactos...');

    tbody.innerHTML = this.data.contacts.map(contact => `
      <tr>
        <td><input type="checkbox" name="contactSelect" value="${contact.id}"></td>
        <td>
          <div class="contact-info">
            <img src="https://ui-avatars.io/api/?name=${encodeURIComponent(contact.name)}&background=25D366&color=fff" 
                 alt="${contact.name}" class="contact-avatar">
            <div class="contact-details">
              <h6>${contact.name}</h6>
              <p>${contact.email}</p>
            </div>
          </div>
        </td>
        <td>${contact.phone}</td>
        <td>
          <span class="lead-score lead-score--${this.getLeadScoreClass(contact.leadScore)}">${contact.leadScore}</span>
        </td>
        <td>${this.formatDateTime(contact.lastInteraction)}</td>
        <td>
          <div class="contact-tags">
            ${contact.tags.map(tag => `<span class="contact-tag">${tag}</span>`).join('')}
          </div>
        </td>
        <td><span class="status status--${contact.status === 'active' ? 'success' : 'warning'}">${contact.status === 'active' ? 'Activo' : 'Inactivo'}</span></td>
        <td>
          <button class="btn btn--secondary btn--sm">👁️</button>
          <button class="btn btn--secondary btn--sm">✏️</button>
        </td>
      </tr>
    `).join('');
    
    console.log('✅ Tabla de contactos renderizada');
  }

  getLeadScoreClass(score) {
    if (score >= 80) return 'high';
    if (score >= 60) return 'medium';
    return 'low';
  }

  // ===============================
  // CONVERSATIONS
  // ===============================
  loadConversations() {
    console.log('💬 Cargando Conversaciones...');
    this.renderConversations();
  }

  renderConversations() {
    const container = document.getElementById('conversationsList');
    if (!container) {
      console.warn('❌ Container de conversaciones no encontrado');
      return;
    }

    console.log('💬 Renderizando conversaciones...');

    container.innerHTML = this.data.conversations.map(conversation => `
      <div class="conversation-item">
        <div class="conversation-avatar">
          ${conversation.contact.name.charAt(0)}
        </div>
        <div class="conversation-content">
          <div class="conversation-header">
            <span class="conversation-name">${conversation.contact.name}</span>
            <span class="conversation-time">${this.formatDateTime(conversation.lastMessage.timestamp)}</span>
          </div>
          <p class="conversation-preview">${conversation.lastMessage.content}</p>
          <div class="conversation-meta">
            <span class="status status--${this.getConversationStatusClass(conversation.status)}">
              ${this.getConversationStatusText(conversation.status)}
            </span>
            <div class="conversation-labels">
              ${conversation.labels.map(label => `<span class="conversation-label">${label}</span>`).join('')}
            </div>
            ${conversation.assignedAgent ? `<small>Asignado: ${conversation.assignedAgent}</small>` : ''}
          </div>
        </div>
      </div>
    `).join('');
    
    console.log('✅ Conversaciones renderizadas');
  }

  getConversationStatusClass(status) {
    const statusMap = {
      'open': 'success',
      'pending': 'warning',
      'resolved': 'info'
    };
    return statusMap[status] || 'info';
  }

  getConversationStatusText(status) {
    const statusMap = {
      'open': 'Abierta',
      'pending': 'Pendiente', 
      'resolved': 'Resuelta'
    };
    return statusMap[status] || status;
  }

  // ===============================
  // TEMPLATES
  // ===============================
  loadTemplates() {
    console.log('📋 Cargando Plantillas...');
    this.renderTemplates();
  }

  renderTemplates() {
    const container = document.getElementById('templatesGrid');
    if (!container) {
      console.warn('❌ Container de plantillas no encontrado');
      return;
    }

    console.log('📋 Renderizando plantillas...');

    container.innerHTML = this.data.templates.map(template => `
      <div class="template-card">
        <div class="template-header">
          <h4 class="template-name">${template.name}</h4>
          <span class="status status--${template.status === 'APPROVED' ? 'success' : 'warning'}">
            ${template.status === 'APPROVED' ? 'Aprobada' : 'Pendiente'}
          </span>
        </div>
        
        <div class="template-meta">
          <div class="template-meta-item">
            <span class="template-meta-label">Categoría</span>
            <span class="template-meta-value">${template.category}</span>
          </div>
          <div class="template-meta-item">
            <span class="template-meta-label">Idioma</span>
            <span class="template-meta-value">${template.language}</span>
          </div>
        </div>
        
        ${template.usage ? `
          <div class="template-usage">
            <span>Enviados: ${template.usage.sent.toLocaleString()}</span>
            <span>Tasa Respuesta: ${template.usage.responseRate}%</span>
          </div>
        ` : ''}
        
        <div style="margin-top: var(--space-16);">
          <small style="color: var(--color-text-secondary);">
            Último uso: ${this.formatDateTime(template.lastUsed)}
          </small>
        </div>
      </div>
    `).join('');
    
    console.log('✅ Plantillas renderizadas');
  }

  // ===============================
  // REPORTS
  // ===============================
  loadReports() {
    console.log('📈 Cargando Reportes...');
    setTimeout(() => {
      this.createFunnelChart();
      this.createResponseTimeChart();
    }, 200);
  }

  createFunnelChart() {
    const ctx = document.getElementById('funnelChart');
    if (!ctx) return;

    if (this.charts.funnel) {
      this.charts.funnel.destroy();
    }

    const funnelData = this.data.analytics.conversionFunnel;

    this.charts.funnel = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: funnelData.map(stage => stage.stage),
        datasets: [{
          label: 'Cantidad',
          data: funnelData.map(stage => stage.count),
          backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5', '#5D878F'],
          borderWidth: 0,
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            callbacks: {
              afterLabel: function(context) {
                const stage = funnelData[context.dataIndex];
                return `Tasa: ${stage.rate}%`;
              }
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: function(value) {
                return value.toLocaleString();
              }
            }
          }
        }
      }
    });
  }

  createResponseTimeChart() {
    const ctx = document.getElementById('responseTimeChart');
    if (!ctx) return;

    if (this.charts.responseTime) {
      this.charts.responseTime.destroy();
    }

    const data = this.data.analytics.responseTimeDistribution;

    this.charts.responseTime = new Chart(ctx, {
      type: 'pie',
      data: {
        labels: ['< 1 min', '1-5 min', '5-30 min', '> 30 min'],
        datasets: [{
          data: [data.under_1min, data['1_to_5min'], data['5_to_30min'], data.over_30min],
          backgroundColor: ['#25D366', '#FFC185', '#B4413C', '#5D878F'],
          borderWidth: 0,
          hoverOffset: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              usePointStyle: true,
              padding: 20
            }
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                return context.label + ': ' + context.parsed + '%';
              }
            }
          }
        }
      }
    });
  }

  updateReportsPeriod(period) {
    console.log(`📅 Actualizando reportes para periodo: ${period}`);
    setTimeout(() => {
      this.createFunnelChart();
      this.createResponseTimeChart();
    }, 300);
  }

  // ===============================
  // SETTINGS & USERS
  // ===============================
  loadSettings() {
    console.log('⚙️ Configuraciones cargadas');
  }

  loadUsers() {
    console.log('👥 Usuarios cargados');
  }

  // ===============================
  // MODALS - FIXED
  // ===============================
  showModal(modalId) {
    console.log(`🪟 Mostrando modal: ${modalId}`);
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
    } else {
      console.error(`❌ Modal no encontrado: ${modalId}`);
    }
  }

  hideModal(modalId) {
    console.log(`🪟 Ocultando modal: ${modalId}`);
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add('hidden');
      document.body.style.overflow = 'auto';
    }
  }

  showCampaignModal() {
    console.log('🚀 Mostrando modal de campaña...');
    this.currentWizardStep = 1;
    this.updateWizardStep();
    this.showModal('campaignModal');
  }

  showContactModal() {
    console.log('📱 Mostrando modal de contacto...');
    this.showModal('contactModal');
  }

  // ===============================
  // CAMPAIGN WIZARD
  // ===============================
  nextWizardStep() {
    if (this.currentWizardStep < 4) {
      this.currentWizardStep++;
      this.updateWizardStep();
    }
  }

  previousWizardStep() {
    if (this.currentWizardStep > 1) {
      this.currentWizardStep--;
      this.updateWizardStep();
    }
  }

  goToWizardStep(stepNumber) {
    this.currentWizardStep = stepNumber;
    this.updateWizardStep();
  }

  updateWizardStep() {
    // Update step indicators
    document.querySelectorAll('.wizard-step').forEach((step, index) => {
      const stepNumber = index + 1;
      if (stepNumber === this.currentWizardStep) {
        step.classList.add('active');
      } else {
        step.classList.remove('active');
      }
    });

    // Update panels
    document.querySelectorAll('.wizard-panel').forEach((panel, index) => {
      const panelNumber = index + 1;
      if (panelNumber === this.currentWizardStep) {
        panel.classList.add('active');
      } else {
        panel.classList.remove('active');
      }
    });

    // Update buttons
    const prevBtn = document.getElementById('wizardPrevious');
    const nextBtn = document.getElementById('wizardNext');
    const launchBtn = document.getElementById('launchCampaign');

    if (prevBtn) prevBtn.style.display = this.currentWizardStep > 1 ? 'block' : 'none';
    if (nextBtn) nextBtn.style.display = this.currentWizardStep < 4 ? 'block' : 'none';
    if (launchBtn) launchBtn.style.display = this.currentWizardStep === 4 ? 'block' : 'none';
  }

  launchCampaign() {
    const campaignName = document.getElementById('campaignName')?.value || 'Nueva Campaña';
    
    this.showNotification('🚀 Campaña lanzada exitosamente!', 'success');
    this.hideModal('campaignModal');
    
    // Simulate adding new campaign
    const newCampaign = {
      id: Date.now(),
      name: campaignName,
      status: 'running',
      type: 'promotional',
      created: new Date().toISOString(),
      progress: {
        current: 0,
        total: 100,
        percentage: 0
      }
    };
    
    this.data.campaigns.unshift(newCampaign);
    
    if (this.currentSection === 'campaigns') {
      this.renderCampaigns();
    }
  }

  // ===============================
  // CONTACT MANAGEMENT
  // ===============================
  saveContact() {
    const name = document.getElementById('contactName')?.value;
    const phone = document.getElementById('contactPhone')?.value;
    const email = document.getElementById('contactEmail')?.value;
    
    if (!name || !phone) {
      this.showNotification('⚠️ Por favor completa nombre y teléfono', 'warning');
      return;
    }

    const newContact = {
      id: Date.now(),
      name,
      phone,
      email: email || '',
      source: document.getElementById('contactSource')?.value || 'manual',
      tags: document.getElementById('contactTags')?.value.split(',').map(t => t.trim()).filter(t => t) || [],
      status: 'active',
      leadScore: Math.floor(Math.random() * 40) + 60,
      lastInteraction: new Date().toISOString(),
      conversationCount: 0,
      customAttributes: {}
    };
    
    this.data.contacts.push(newContact);
    this.hideModal('contactModal');
    this.showNotification('✅ Contacto agregado exitosamente', 'success');
    
    if (this.currentSection === 'contacts') {
      this.renderContactsTable();
    }
  }

  // ===============================
  // UTILITY METHODS
  // ===============================
  updateHealthIndicators() {
    const health = this.data.systemHealth;
    
    // Update rate limit indicator
    const rateLimitElement = document.querySelector('#rateLimitHealth .rate-limit-text');
    if (rateLimitElement) {
      rateLimitElement.textContent = `${this.data.chatwootConfig.rateLimits.current}/${this.data.chatwootConfig.rateLimits.limit}`;
    }
  }

  startRealTimeUpdates() {
    // Simulate real-time updates
    this.intervals.realTime = setInterval(() => {
      if (this.currentSection === 'dashboard') {
        this.updateRealTimeMetrics();
      }
      
      // Randomly update rate limit
      if (Math.random() > 0.7) {
        this.data.chatwootConfig.rateLimits.current = Math.min(
          this.data.chatwootConfig.rateLimits.current + Math.floor(Math.random() * 5),
          this.data.chatwootConfig.rateLimits.limit
        );
        this.updateHealthIndicators();
      }
    }, 30000); // Every 30 seconds
  }

  formatDateTime(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffMins < 1) return 'ahora';
    if (diffMins < 60) return `hace ${diffMins}m`;
    if (diffHours < 24) return `hace ${diffHours}h`;
    if (diffDays < 7) return `hace ${diffDays}d`;
    
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification--${type}`;
    notification.style.cssText = `
      position: fixed;
      top: 90px;
      right: 20px;
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-base);
      padding: var(--space-16);
      box-shadow: var(--shadow-lg);
      z-index: 1001;
      max-width: 400px;
      animation: slideInRight 0.3s ease-out;
    `;
    
    const typeIcons = {
      'success': '✅',
      'warning': '⚠️',
      'error': '❌',
      'info': 'ℹ️'
    };
    
    notification.innerHTML = `
      <div style="display: flex; align-items: flex-start; gap: var(--space-12);">
        <span style="font-size: var(--font-size-lg);">${typeIcons[type]}</span>
        <div style="flex: 1;">
          <div style="font-size: var(--font-size-base); color: var(--color-text); font-weight: var(--font-weight-medium);">
            ${message}
          </div>
        </div>
        <button onclick="this.closest('.notification').remove()" 
                style="background: none; border: none; color: var(--color-text-secondary); cursor: pointer; font-size: var(--font-size-lg); padding: 0;">×</button>
      </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
      if (document.body.contains(notification)) {
        notification.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => {
          if (document.body.contains(notification)) {
            document.body.removeChild(notification);
          }
        }, 300);
      }
    }, 5000);
  }

  // Stub methods for additional functionality
  refreshDashboard() {
    this.showNotification('🔄 Dashboard actualizado', 'info');
    this.loadDashboard();
  }

  showNotifications() {
    this.showNotification('🔔 Panel de notificaciones próximamente', 'info');
  }

  importContacts() {
    this.showNotification('📥 Función de importación próximamente', 'info');
  }

  exportContacts() {
    this.showNotification('📤 Exportando contactos...', 'info');
  }

  syncTemplates() {
    this.showNotification('🔄 Sincronizando plantillas con WhatsApp API...', 'info');
  }

  createTemplate() {
    this.showNotification('📝 Editor de plantillas próximamente', 'info');
  }

  exportReport() {
    this.showNotification('📤 Generando reporte PDF...', 'info');
  }

  customReport() {
    this.showNotification('📊 Constructor de reportes próximamente', 'info');
  }

  addUser() {
    this.showNotification('👥 Función de usuarios próximamente', 'info');
  }

  applyFilters() {
    this.showNotification('🔍 Aplicando filtros...', 'info');
    // Implement filtering logic
  }
}

// Add notification animations CSS
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
  @keyframes slideInRight {
    from { transform: translateX(100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
  @keyframes slideOutRight {
    from { transform: translateX(0); opacity: 1; }
    to { transform: translateX(100%); opacity: 0; }
  }
`;
document.head.appendChild(notificationStyles);

// Initialize application when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
  console.log('🎉 DOM Loaded - Inicializando WhatsApp CRM...');
  window.crm = new WhatsAppCRM();
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
  if (window.crm && window.crm.intervals) {
    Object.values(window.crm.intervals).forEach(interval => clearInterval(interval));
  }
});