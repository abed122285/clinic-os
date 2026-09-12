export type Locale = "ar" | "en";

export interface TranslationDictionary {
  common: {
    save: string;
    saved: string;
    saving: string;
    cancel: string;
    delete: string;
    edit: string;
    create: string;
    add: string;
    search: string;
    filter: string;
    refresh: string;
    actions: string;
    status: string;
    active: string;
    inactive: string;
    draft: string;
    archived: string;
    loading: string;
    noData: string;
    back: string;
    confirm: string;
    all: string;
    view: string;
    date: string;
    time: string;
    phone: string;
    email: string;
    name: string;
    branch: string;
    notes: string;
    switchLanguage: string;
    export: string;
    close: string;
    reset: string;
    details: string;
    options: string;
    unknown: string;
    yes: string;
    no: string;
    none: string;
    total: string;
    role: string;
    description: string;
    category: string;
    priority: string;
    type: string;
    required: string;
    optional: string;
    error: string;
    success: string;
    allStatuses: string;
    viewAll: string;
    plan: string;
    roles: {
      owner: string;
      admin: string;
      staff: string;
      receptionist: string;
      doctor: string;
    };
  };
  brand: {
    name: string;
    tagline: string;
    subtitle: string;
    smarterCare: string;
  };
  nav: {
    overview: string;
    inbox: string;
    leads: string;
    bookings: string;
    services: string;
    departments: string;
    knowledge: string;
    faqs: string;
    analytics: string;
    settings: string;
    ai: string;
    whatsapp: string;
    billing: string;
    branches: string;
    automations: string;
    audit: string;
    groups: {
      patientOperations: string;
      clinicConfiguration: string;
      insights: string;
      administration: string;
    };
  };
  auth: {
    signIn: string;
    welcomeBack: string;
    signInSubtitle: string;
    workEmail: string;
    emailPlaceholder: string;
    password: string;
    passwordPlaceholder: string;
    signingIn: string;
    createAccount: string;
    dontHaveAccount: string;
    alreadyHaveAccount: string;
    registerTitle: string;
    registerSubtitle: string;
    fullName: string;
    fullNamePlaceholder: string;
    clinicName: string;
    clinicNamePlaceholder: string;
    creatingAccount: string;
    logout: string;
    loginFailed: string;
    registerSuccess: string;
    minPasswordLength: string;
    emailAlreadyRegisteredTitle: string;
    emailAlreadyRegisteredPrompt: string;
    signInWithThisEmail: string;
    useDifferentEmail: string;
    enterPasswordToContinue: string;
    forgotPassword: string;
    forgotPasswordTitle: string;
    forgotPasswordSubtitle: string;
    sendResetLink: string;
    sendingResetLink: string;
    resetLinkSentTitle: string;
    resetLinkSentMessage: string;
    backToSignIn: string;
    resetPasswordTitle: string;
    resetPasswordSubtitle: string;
    newPassword: string;
    newPasswordPlaceholder: string;
    confirmPassword: string;
    confirmPasswordPlaceholder: string;
    resetPasswordButton: string;
    resettingPassword: string;
    passwordResetSuccess: string;
    passwordsDoNotMatch: string;
    invalidOrExpiredResetLink: string;
    requestNewResetLink: string;
  };
  dashboard: {
    goodMorning: string;
    goodAfternoon: string;
    goodEvening: string;
    summary: string;
    todayAppointments: string;
    upcomingAppointments: string;
    newLeads: string;
    bookingRequests: string;
    pendingHandoffs: string;
    clinicSetup: string;
    activeServices: string;
    bookingEnabled: string;
    knowledgeItems: string;
    faqs: string;
    recentActivity: string;
    noActivity: string;
    leadPipeline: string;
    pipelineDescription: string;
    responseTimeTarget: string;
    pipelineStages: {
      new: string;
      engaged: string;
      qualified: string;
      bookingRequested: string;
      booked: string;
    };
  };
  crm: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    totalPatients: string;
    newLeads: string;
    returning: string;
    withUpcomingApt: string;
    unconverted: string;
    filterLabel: string;
    filters: {
      all: string;
      new: string;
      returning: string;
      upcoming: string;
      unconverted: string;
    };
    columns: {
      patient: string;
      status: string;
      type: string;
      nextAppointment: string;
      history: string;
      tags: string;
      lastActive: string;
      actions: string;
    };
    noMatching: string;
    noMatchingBody: string;
    noPatients: string;
    noPatientsBody: string;
    view360: string;
    noneScheduled: string;
    unknownPatient: string;
    lead: string;
    typeNew: string;
    typeReturning: string;
    patient360: {
      title: string;
      backToPatients: string;
      patientNotFound: string;
      patientNotFoundBody: string;
      overview: string;
      timeline: string;
      appointments: string;
      notes: string;
      addNote: string;
      notePlaceholder: string;
      scheduleAppointment: string;
      totalBookings: string;
      completedBookings: string;
      cancelledBookings: string;
      source: string;
      tags: string;
      addTag: string;
      channel: string;
      firstSeen: string;
      lastInteraction: string;
    };
  };
  bookings: {
    title: string;
    subtitle: string;
    accessRestrictedTitle: string;
    accessRestrictedBody: string;
    searchPlaceholder: string;
    allStatuses: string;
    statuses: {
      requested: string;
      confirmed: string;
      completed: string;
      cancelled: string;
      noShow: string;
    };
    views: {
      list: string;
      day: string;
    };
    newBooking: string;
    columns: {
      ref: string;
      patient: string;
      service: string;
      dateTime: string;
      status: string;
      actions: string;
    };
    noAppointments: string;
    noAppointmentsForFilters: string;
    viewDetails: string;
    modalTitle: string;
    patient: string;
    service: string;
    date: string;
    time: string;
    status: string;
    source: string;
    notes: string;
    actions: {
      confirm: string;
      cancel: string;
      complete: string;
      noShow: string;
    };
    createModal: {
      title: string;
      patientLabel: string;
      selectPatient: string;
      serviceLabel: string;
      selectService: string;
      dateLabel: string;
      startTime: string;
      endTime: string;
      notesLabel: string;
      notesPlaceholder: string;
      submit: string;
      creating: string;
    };
    notifications: {
      created: string;
      updated: string;
      failedUpdate: string;
      failedCreate: string;
    };
  };
  inbox: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    filters: {
      all: string;
      open: string;
      needsStaff: string;
      closed: string;
    };
    badges: {
      humanEmergency: string;
      humanNeeded: string;
    };
    noConversations: string;
    noConversationsBody: string;
    selectConversation: string;
    actions: {
      takeover: string;
      returnToAI: string;
      closeChat: string;
    };
    handoffAlert: {
      title: string;
      description: string;
    };
    inputPlaceholder: string;
    send: string;
    patientContext: {
      title: string;
      phone: string;
      status: string;
      appointments: string;
      leadDetails: string;
      viewProfile: string;
    };
    messages: {
      failedToSend: string;
      aiResponse: string;
      staffReply: string;
    };
  };
  services: {
    title: string;
    subtitle: string;
    accessRestrictedTitle: string;
    accessRestrictedBody: string;
    addService: string;
    searchPlaceholder: string;
    columns: {
      name: string;
      department: string;
      duration: string;
      price: string;
      deposit: string;
      status: string;
      actions: string;
    };
    noServices: string;
    minutes: string;
    sar: string;
    consultationRequired: string;
    bookingEnabled: string;
    form: {
      newTitle: string;
      editTitle: string;
      nameLabel: string;
      namePlaceholder: string;
      deptLabel: string;
      selectDept: string;
      durationLabel: string;
      priceLabel: string;
      priceTypeLabel: string;
      priceTypes: {
        fixed: string;
        startingAt: string;
        custom: string;
      };
      depositLabel: string;
      descriptionLabel: string;
      descriptionPlaceholder: string;
      requiresConsultation: string;
      bookingEnabled: string;
      statusLabel: string;
      submitCreate: string;
      submitUpdate: string;
    };
    deleteConfirm: {
      title: string;
      body: string;
    };
    notices: {
      created: string;
      updated: string;
      deleted: string;
    };
  };
  departments: {
    title: string;
    subtitle: string;
    accessRestrictedTitle: string;
    accessRestrictedBody: string;
    addDepartment: string;
    searchPlaceholder: string;
    columns: {
      name: string;
      head: string;
      servicesCount: string;
      status: string;
      actions: string;
    };
    noDepartments: string;
    form: {
      newTitle: string;
      editTitle: string;
      nameLabel: string;
      namePlaceholder: string;
      headLabel: string;
      headPlaceholder: string;
      descriptionLabel: string;
      descriptionPlaceholder: string;
      statusLabel: string;
      submitCreate: string;
      submitUpdate: string;
    };
    deleteConfirm: {
      title: string;
      body: string;
    };
    notices: {
      created: string;
      updated: string;
      deleted: string;
    };
  };
  knowledge: {
    title: string;
    subtitle: string;
    accessRestrictedTitle: string;
    accessRestrictedBody: string;
    addItem: string;
    searchPlaceholder: string;
    columns: {
      title: string;
      category: string;
      department: string;
      published: string;
      actions: string;
    };
    noItems: string;
    form: {
      newTitle: string;
      editTitle: string;
      titleLabel: string;
      titlePlaceholder: string;
      categoryLabel: string;
      contentLabel: string;
      contentPlaceholder: string;
      publishedLabel: string;
      submitCreate: string;
      submitUpdate: string;
    };
    deleteConfirm: {
      title: string;
      body: string;
    };
    notices: {
      created: string;
      updated: string;
      deleted: string;
    };
  };
  faqs: {
    title: string;
    subtitle: string;
    accessRestrictedTitle: string;
    accessRestrictedBody: string;
    addFaq: string;
    searchPlaceholder: string;
    columns: {
      question: string;
      category: string;
      department: string;
      actions: string;
    };
    noFaqs: string;
    form: {
      newTitle: string;
      editTitle: string;
      questionLabel: string;
      questionPlaceholder: string;
      answerLabel: string;
      answerPlaceholder: string;
      categoryLabel: string;
      deptLabel: string;
      submitCreate: string;
      submitUpdate: string;
    };
    deleteConfirm: {
      title: string;
      body: string;
    };
    notices: {
      created: string;
      updated: string;
      deleted: string;
    };
  };
  whatsapp: {
    title: string;
    subtitle: string;
    accessRestrictedTitle: string;
    accessRestrictedBody: string;
    notConfiguredTitle: string;
    notConfiguredBody: string;
    addInstance: string;
    newInstanceTitle: string;
    instanceNameLabel: string;
    instanceNamePlaceholder: string;
    qrModalTitle: string;
    qrInstructions: string;
    qrConnecting: string;
    statuses: {
      connected: string;
      connecting: string;
      disconnected: string;
      error: string;
      loggedOut: string;
      created: string;
      notConfigured: string;
    };
    actions: {
      connect: string;
      disconnect: string;
      restart: string;
      refresh: string;
      delete: string;
    };
    aiReceptionistToggle: string;
    lastSeen: string;
    phone: string;
    health: string;
    healthy: string;
    degraded: string;
    noInstances: string;
    addWhatsApp: string;
    connectWhatsApp: string;
    channelNameLabel: string;
    channelNamePlaceholder: string;
    channelNameHelp: string;
    branchLabel: string;
    allBranches: string;
    openOnPhone: string;
    goToLinkedDevices: string;
    scanBelow: string;
    qrExpired: string;
    refreshQr: string;
    connectedSuccess: string;
    done: string;
    waitingForConnection: string;
    disconnectConfirmTitle: string;
    disconnectConfirmPrompt: string;
    disconnectConfirmDesc: string;
    reconnect: string;
    disconnect: string;
    planLimitReached: string;
    upgradePlan: string;
    unauthorizedBranch: string;
    deleteConfirmTitle: string;
    deleteConfirmPrompt: string;
    connectedAt: string;
    disconnectedAt: string;
  };
  analytics: {
    title: string;
    subtitle: string;
    accessRestrictedTitle: string;
    accessRestrictedBody: string;
    noDataTitle: string;
    noDataBody: string;
    ranges: {
      all: string;
      today: string;
      sevenDays: string;
      thirtyDays: string;
      ninetyDays: string;
      custom: string;
    };
    metrics: {
      conversations: string;
      open: string;
      pendingHandoff: string;
      closed: string;
      inboundMessages: string;
      outboundMessages: string;
      aiResponses: string;
      failedOutbound: string;
      appointments: string;
      requested: string;
      confirmed: string;
      completed: string;
      cancelled: string;
      noShow: string;
    };
    sections: {
      conversationsOverTime: string;
      aiAndHandoff: string;
      aiHandled: string;
      handoffs: string;
      handoffReasons: string;
      noHandoffs: string;
      revenueAndPipeline: string;
      realizedFixed: string;
      realizedEst: string;
      pipelineFixed: string;
      pipelineEst: string;
      leadSources: string;
      totalLeads: string;
      topServices: string;
      noServicesBooked: string;
      whatsapp: string;
      connected: string;
      disconnected: string;
      totalInstances: string;
      responseTimeTarget: string;
      targetDescription: string;
      range: string;
    };
  };
  ai: {
    title: string;
    subtitle: string;
    accessRestrictedTitle: string;
    accessRestrictedBody: string;
    environmentNotice: string;
    provider: string;
    status: string;
    promptPlayground: string;
    testPatientMessage: string;
    simulateReceptionist: string;
    simulating: string;
    response: string;
    detectedIntent: string;
    groundedSources: string;
    handoffRequired: string;
    safetyChecks: string;
  };
  settings: {
    title: string;
    subtitle: string;
    accessRestrictedTitle: string;
    accessRestrictedBody: string;
    clinicProfile: string;
    clinicName: string;
    plan: string;
    planSuffix: string;
    profileNote: string;
    workingHours: {
      title: string;
      subtitle: string;
      days: string[];
      open: string;
      close: string;
      closed: string;
      save: string;
      saving: string;
      success: string;
      error: string;
    };
    bookingRules: {
      title: string;
      subtitle: string;
      leadTime: string;
      leadTimeHours: string;
      slotDuration: string;
      slotDurationMinutes: string;
      bufferTime: string;
      bufferMinutes: string;
      maxAdvance: string;
      maxAdvanceDays: string;
      cancellationCutoff: string;
      cancellationCutoffHours: string;
      autoConfirm: string;
      save: string;
      saving: string;
      success: string;
      error: string;
    };
    team: {
      title: string;
      columns: {
        name: string;
        role: string;
        email: string;
      };
      noMembers: string;
      noMembersBody: string;
      restrictedTitle: string;
      restrictedBody: string;
      invitationsNote: string;
    };
    cards: {
      integrationsTitle: string;
      billingTitle: string;
      billingDesc: string;
      billingButton: string;
      branchesTitle: string;
      branchesDesc: string;
      branchesButton: string;
      auditTitle: string;
      auditDesc: string;
      auditButton: string;
      automationsTitle: string;
      automationsDesc: string;
      automationsButton: string;
    };
  };
  billing: {
    title: string;
    subtitle: string;
    accessRestrictedTitle: string;
    accessRestrictedBody: string;
    backToSettings: string;
    activePlan: string;
    tierStarter: string;
    tierPro: string;
    tierEnterprise: string;
    currentPeriod: string;
    renewsOn: string;
    usageAndQuotas: string;
    messagesQuota: string;
    branchesQuota: string;
    seatsQuota: string;
    unlimited: string;
    used: string;
    upgradeButton: string;
    manageSubscription: string;
    statuses: {
      active: string;
      trialing: string;
      pastDue: string;
      expired: string;
      suspended: string;
    };
  };
  branches: {
    title: string;
    subtitle: string;
    accessRestrictedTitle: string;
    accessRestrictedBody: string;
    allBranches: string;
    filterByBranch: string;
    addBranch: string;
    quotaBanner: string;
    quotaReached: string;
    upgradeToMore: string;
    configured: string;
    membersCount: string;
    mainBranch: string;
    columns: {
      name: string;
      code: string;
      city: string;
      members: string;
      status: string;
      actions: string;
    };
    modal: {
      newTitle: string;
      nameLabel: string;
      namePlaceholder: string;
      codeLabel: string;
      codePlaceholder: string;
      cityLabel: string;
      cityPlaceholder: string;
      submit: string;
    };
  };
  automations: {
    title: string;
    subtitle: string;
    accessRestrictedTitle: string;
    accessRestrictedBody: string;
    quotaBanner: string;
    addRule: string;
    rulesList: string;
    noRules: string;
    noRulesBody: string;
    activeRules: string;
    trigger: string;
    action: string;
    triggers: {
      leadCreated: string;
      appointmentRequested: string;
      appointmentConfirmed: string;
      appointmentCancelled: string;
      handoffRequested: string;
    };
    actionsList: {
      sendWhatsappMessage: string;
      notifyStaff: string;
      escalateEmergency: string;
    };
    statusActive: string;
    statusInactive: string;
    quietHoursNotice: string;
  };
  audit: {
    title: string;
    subtitle: string;
    accessRestrictedTitle: string;
    accessRestrictedBody: string;
    filterAction: string;
    filterEntity: string;
    filterDateFrom: string;
    filterDateTo: string;
    allActions: string;
    allEntities: string;
    exportLogs: string;
    columns: {
      action: string;
      user: string;
      entity: string;
      timestamp: string;
      details: string;
    };
    noLogs: string;
    pagination: {
      previous: string;
      next: string;
      page: string;
    };
  };
  notifications: {
    title: string;
    unread: string;
    markAllRead: string;
    loading: string;
    noNotifications: string;
  };
  marketing: {
    nav: {
      home: string;
      product: string;
      solutions: string;
      howItWorks: string;
      pricing: string;
      features: string;
      demo: string;
      security: string;
      contact: string;
      signIn: string;
      getStarted: string;
      language: string;
    };
    hero: {
      eyebrow: string;
      title: string;
      subtitle: string;
      bookDemo: string;
      seeHowItWorks: string;
      regionBadge: string;
    };
    trust: {
      roleBasedAccess: string;
      secureDataHandling: string;
      humanOversight: string;
      controlledIntegrations: string;
      auditReady: string;
    };
    problem: {
      eyebrow: string;
      title: string;
      subtitle: string;
      cards: Array<{
        title: string;
        body: string;
      }>;
      flow: string[];
      closing: string;
    };
    solution: {
      eyebrow: string;
      title: string;
      subtitle: string;
      workflowSteps: string[];
      humanAiEyebrow: string;
      humanAiTitle: string;
      humanAiSubtitle: string;
      aiTitle: string;
      teamTitle: string;
      aiTasks: string[];
      teamTasks: string[];
    };
    productShowcase: {
      eyebrow: string;
      title: string;
      subtitle: string;
      points: string[];
    };
    featureCards: {
      eyebrow: string;
      title: string;
      subtitle: string;
      cards: Array<{
        title: string;
        body: string;
      }>;
    };
    dashboardPreview: {
      eyebrow: string;
      title: string;
      subtitle: string;
      goodMorning: string;
      overview: string;
      live: string;
      recentActivity: string;
      sampleDataNote: string;
      sideNav: {
        overview: string;
        inbox: string;
        leads: string;
        bookings: string;
        analytics: string;
        settings: string;
      };
      metrics: Array<{
        label: string;
        value: string;
      }>;
      recentRows: Array<{
        label: string;
        status: string;
        tone: "neutral" | "success" | "navy";
      }>;
    };
    howItWorks: {
      eyebrow: string;
      title: string;
      steps: Array<{
        num: string;
        title: string;
        body: string;
      }>;
      storyChain: string[];
    };
    useCases: {
      eyebrow: string;
      title: string;
      subtitle: string;
      cases: Array<{
        title: string;
        body: string;
      }>;
    };
    pricing: {
      eyebrow: string;
      title: string;
      subtitle: string;
      mostPopular: string;
      custom: string;
      month: string;
      tiers: Array<{
        name: string;
        desc: string;
        price: string | null;
        suffix: string;
        cta: string;
        popular?: boolean;
      }>;
      features: {
        humanHandoff: string;
        secureData: string;
        roleBased: string;
      };
      disclaimer: string;
    };
    faqs: {
      eyebrow: string;
      title: string;
      items: Array<{
        q: string;
        a: string;
      }>;
    };
    ctaBand: {
      defaultTitle: string;
      defaultSub: string;
      bookDemo: string;
      seeInAction: string;
    };
    footer: {
      description: string;
      builtFor: string;
      columns: {
        product: string;
        company: string;
        legal: string;
      };
      copyright: string;
      tagline: string;
    };
    subpages: {
      pricing: {
        eyebrow: string;
        title: string;
        sub: string;
        assurances: string[];
        ctaTitle: string;
        ctaSub: string;
        talkToSales: string;
        tryDemo: string;
      };
      howItWorks: {
        eyebrow: string;
        title: string;
        sub: string;
        steps: Array<{
          num: string;
          title: string;
          body: string;
        }>;
        closing: string[];
        closingPunchline: string;
      };
      features: {
        eyebrow: string;
        title: string;
        sub: string;
        systems: Array<{
          title: string;
          systemNumber: string;
          points: string[];
        }>;
        ctaTitle: string;
        ctaSub: string;
      };
      product: {
        eyebrow: string;
        title: string;
        sub: string;
        modules: Array<{
          num: string;
          title: string;
          intro: string;
          items?: string[];
          statusFlow?: string[];
          flow?: string[];
          note?: string;
          quote?: string;
          metrics?: boolean;
        }>;
      };
      security: {
        eyebrow: string;
        title: string;
        sub: string;
        baselineNote: string;
        practices: Array<{
          title: string;
          body: string;
        }>;
        certificationsTitle: string;
        certificationsBody: string;
        honestyByDefault: string;
        ctaTitle: string;
        ctaSub: string;
        contactUs: string;
        seeProduct: string;
      };
      contact: {
        eyebrow: string;
        title: string;
        sub: string;
        fastResponse: string;
        fastResponseSub: string;
        whatHappensNext: string;
        steps: string[];
        privacyNotice: string;
        privacyLink: string;
        securityLink: string;
        andWord: string;
        form: {
          nameLabel: string;
          namePlaceholder: string;
          clinicLabel: string;
          clinicPlaceholder: string;
          emailLabel: string;
          emailPlaceholder: string;
          whatsappLabel: string;
          whatsappPlaceholder: string;
          locationsLabel: string;
          locationsPlaceholder: string;
          locationsOptions: string[];
          messageLabel: string;
          messagePlaceholder: string;
          submit: string;
          submitting: string;
          errors: {
            name: string;
            clinic: string;
            email: string;
          };
          success: {
            title: string;
            description: string;
          };
        };
      };
      demo: {
        eyebrow: string;
        title: string;
        sub: string;
        stages: string[];
        startConversation: string;
        replay: string;
        disclaimer: string;
        checksTitle: string;
        checks: string[];
        summary: string;
        ctaTitle: string;
        ctaSub: string;
      };
      privacy: {
        eyebrow: string;
        title: string;
        lastUpdated: string;
        sections: Array<{
          title: string;
          body: string;
        }>;
        contactTitle: string;
        contactBody: string;
        contactLink: string;
      };
      terms: {
        eyebrow: string;
        title: string;
        lastUpdated: string;
        sections: Array<{
          title: string;
          body: string;
        }>;
        contactTitle: string;
        contactBody: string;
        contactLink: string;
      };
    };
    whatsapp: {
      online: string;
      typeMessage: string;
    };
  };
}

export const translations: Record<Locale, TranslationDictionary> = {
  ar: {
    common: {
      save: "حفظ",
      saved: "تم الحفظ",
      saving: "جارٍ الحفظ...",
      cancel: "إلغاء",
      delete: "حذف",
      edit: "تعديل",
      create: "إنشاء",
      add: "إضافة",
      search: "بحث...",
      filter: "تصفية",
      refresh: "تحديث",
      actions: "الإجراءات",
      status: "الحالة",
      active: "نشط",
      inactive: "غير نشط",
      draft: "مسودة",
      archived: "مؤرشف",
      loading: "جارٍ التحميل...",
      noData: "لا توجد بيانات بعد",
      back: "رجوع",
      confirm: "تأكيد",
      all: "الكل",
      view: "عرض",
      date: "التاريخ",
      time: "الوقت",
      phone: "رقم الهاتف",
      email: "البريد الإلكتروني",
      name: "الاسم",
      branch: "الفرع",
      notes: "ملاحظات",
      switchLanguage: "تغيير اللغة",
      export: "تصدير",
      close: "إغلاق",
      reset: "إعادة ضبط",
      details: "التفاصيل",
      options: "الخيارات",
      unknown: "غير معروف",
      yes: "نعم",
      no: "لا",
      none: "لا يوجد",
      total: "الإجمالي",
      role: "الدور",
      description: "الوصف",
      category: "الفئة",
      priority: "الأولوية",
      type: "النوع",
      required: "إلزامي",
      optional: "اختياري",
      error: "خطأ",
      success: "نجاح",
      allStatuses: "جميع الحالات",
      viewAll: "عرض الكل",
      plan: "باقة",
      roles: {
        owner: "المالك",
        admin: "مسؤول",
        staff: "موظف",
        receptionist: "موظف استقبال",
        doctor: "طبيب",
      },
    },
    brand: {
      name: "ClinicOS",
      tagline: "إدارة عيادتك بذكاء",
      subtitle: "نظام ذكي متكامل للتواصل مع المرضى وإدارة العيادات الطبية.",
      smarterCare: "رعاية أذكى. غدٌ أوفر صحة.",
    },
    nav: {
      overview: "نظرة عامة",
      inbox: "صندوق المحادثات",
      leads: "المرضى المحتملون",
      bookings: "المواعيد والحجوزات",
      services: "الخدمات والأسعار",
      departments: "الأقسام الطبية",
      knowledge: "قاعدة المعرفة",
      faqs: "الأسئلة الشائعة",
      analytics: "التحليلات والتقارير",
      settings: "الإعدادات",
      ai: "موظف الاستقبال الذكي",
      whatsapp: "واتساب",
      billing: "الاشتراكات والفواتير",
      branches: "الفروع والمواقع",
      automations: "الأتمتة والإشعارات",
      audit: "سجل التدقيق والأمان",
      groups: {
        patientOperations: "عمليات المرضى",
        clinicConfiguration: "تهيئة العيادة",
        insights: "التقارير والرؤى",
        administration: "إدارة النظام",
      },
    },
    auth: {
      signIn: "تسجيل الدخول",
      welcomeBack: "مرحبًا بك مجددًا",
      signInSubtitle: "سجّل الدخول إلى مساحة عمل عيادتك في كلينيك أو إس.",
      workEmail: "البريد الإلكتروني المهني",
      emailPlaceholder: "name@clinic.com",
      password: "كلمة المرور",
      passwordPlaceholder: "••••••••••",
      signingIn: "جارٍ تسجيل الدخول...",
      createAccount: "إنشاء حساب جديد",
      dontHaveAccount: "ليس لديك حساب بعد؟",
      alreadyHaveAccount: "لديك حساب بالفعل؟",
      registerTitle: "إنشاء مساحة عمل للعيادة",
      registerSubtitle: "ابدأ إدارة عيادتك بذكاء مع ClinicOS في أقل من دقيقتين.",
      fullName: "الاسم الكامل",
      fullNamePlaceholder: "د. سارة المنصور",
      clinicName: "اسم العيادة أو المركز الطبي",
      clinicNamePlaceholder: "عيادة الصفوة لطب الأسنان",
      creatingAccount: "جارٍ إنشاء مساحة العمل...",
      logout: "تسجيل الخروج",
      loginFailed: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
      registerSuccess: "تم إنشاء مساحة العمل بنجاح! جارٍ التحويل...",
      minPasswordLength: "كلمة المرور يجب أن لا تقل عن 8 أحرف.",
      emailAlreadyRegisteredTitle: "هذا البريد الإلكتروني مسجل بالفعل",
      emailAlreadyRegisteredPrompt: "هل تريد تسجيل الدخول إلى حسابك بدلًا من إنشاء حساب جديد؟",
      signInWithThisEmail: "تسجيل الدخول بهذا البريد",
      useDifferentEmail: "استخدام بريد إلكتروني آخر",
      enterPasswordToContinue: "تم إدخال بريدك الإلكتروني. يرجى إدخال كلمة المرور للمتابعة.",
      forgotPassword: "نسيت كلمة المرور؟",
      forgotPasswordTitle: "إعادة تعيين كلمة المرور",
      forgotPasswordSubtitle: "أدخل بريدك الإلكتروني المهني وسنرسل لك تعليمات استعادة الوصول إلى حسابك.",
      sendResetLink: "إرسال رابط إعادة التعيين",
      sendingResetLink: "جارٍ الإرسال...",
      resetLinkSentTitle: "تحقق من بريدك الإلكتروني",
      resetLinkSentMessage: "إذا كان هذا البريد مسجلًا لدينا، فستصلك رسالة تحتوي على رابط لإعادة تعيين كلمة المرور خلال دقائق.",
      backToSignIn: "العودة إلى تسجيل الدخول",
      resetPasswordTitle: "تعيين كلمة مرور جديدة",
      resetPasswordSubtitle: "يرجى إدخال كلمة مرور قوية وجديدة لحساب عيادتك.",
      newPassword: "كلمة المرور الجديدة",
      newPasswordPlaceholder: "••••••••••",
      confirmPassword: "تأكيد كلمة المرور الجديدة",
      confirmPasswordPlaceholder: "••••••••••",
      resetPasswordButton: "تحديث كلمة المرور",
      resettingPassword: "جارٍ تحديث كلمة المرور...",
      passwordResetSuccess: "تم تحديث كلمة المرور بنجاح! يمكنك الآن تسجيل الدخول.",
      passwordsDoNotMatch: "كلمتا المرور غير متطابقتين.",
      invalidOrExpiredResetLink: "رابط إعادة التعيين غير صالح أو انتهت صلاحيته.",
      requestNewResetLink: "طلب رابط جديد",
    },
    dashboard: {
      goodMorning: "صباح الخير",
      goodAfternoon: "مساء الخير",
      goodEvening: "مساء الخير",
      summary: "إليك ملخص ما يحدث اليوم في",
      todayAppointments: "مواعيد اليوم",
      upcomingAppointments: "المواعيد القادمة",
      newLeads: "مرضى جدد",
      bookingRequests: "طلبات الحجز",
      pendingHandoffs: "تحويلات للطاقم",
      clinicSetup: "جاهزية العيادة",
      activeServices: "خدمات مفعّلة",
      bookingEnabled: "حجز إلكتروني مفعّل",
      knowledgeItems: "مقالات المعرفة",
      faqs: "الأسئلة الشائعة",
      recentActivity: "النشاط الأخير",
      noActivity: "لا يوجد نشاط حديث بعد.",
      leadPipeline: "مسار تحويل المرضى",
      pipelineDescription: "كل محادثة مريض تنتقل بسلاسة عبر هذا المسار — من أول استفسار إلى موعد مؤكد.",
      responseTimeTarget: "الهدف الزمني للاستجابة: أقل من 10 ثوانٍ.",
      pipelineStages: {
        new: "جديد",
        engaged: "متفاعل",
        qualified: "مؤهل",
        bookingRequested: "طلب حجز",
        booked: "تم التأكيد",
      },
    },
    crm: {
      title: "المرضى وإدارة العلاقات",
      subtitle: "سجلات المرضى الموحدة، وحالات المواعيد، وتتبع التفاعل عبر القنوات.",
      searchPlaceholder: "بحث بالاسم أو رقم الهاتف...",
      totalPatients: "إجمالي المرضى",
      newLeads: "مرضى جدد",
      returning: "مرضى عائدون",
      withUpcomingApt: "لديهم موعد قادم",
      unconverted: "غير مؤكد حجزهم",
      filterLabel: "التصفية:",
      filters: {
        all: "جميع المرضى",
        new: "مرضى جدد",
        returning: "عائدون",
        upcoming: "حجوزات قادمة",
        unconverted: "استفسارات غير مؤكدة",
      },
      columns: {
        patient: "المريض / جهة الاتصال",
        status: "الحالة",
        type: "النوع",
        nextAppointment: "الموعد القادم",
        history: "السجل",
        tags: "الوسوم",
        lastActive: "آخر تفاعل",
        actions: "الإجراءات",
      },
      noMatching: "لا يوجد مرضى مطابقون",
      noMatchingBody: "لم يتم العثور على سجلات تطابق بحثك. جرب اسمًا أو رقمًا مختلفًا.",
      noPatients: "لا يوجد مرضى حتى الآن",
      noPatientsBody: "سيظهر المرضى هنا بمجرد وصول استفسارات عبر واتساب أو تسجيل حجز يدوي.",
      view360: "عرض شامل 360",
      noneScheduled: "لا يوجد موعد مجدول",
      unknownPatient: "مريض غير مسجل",
      lead: "محتمل",
      typeNew: "مريض جديد",
      typeReturning: "مريض عائد",
      patient360: {
        title: "الملف الشامل للمريض",
        backToPatients: "العودة إلى قائمة المرضى",
        patientNotFound: "المريض غير موجود",
        patientNotFoundBody: "هذا السجل غير متاح أو يتبع لعيادة أخرى.",
        overview: "نظرة عامة",
        timeline: "الجدول الزمني للتفاعل",
        appointments: "المواعيد",
        notes: "الملاحظات الإكلينيكية والطبية",
        addNote: "إضافة ملاحظة",
        notePlaceholder: "اكتب ملاحظة حول حالة المريض أو تفضيلاته...",
        scheduleAppointment: "جدولة موعد للمريض",
        totalBookings: "إجمالي الحجوزات",
        completedBookings: "المكتملة",
        cancelledBookings: "الملغاة",
        source: "مصدر المريض",
        tags: "الوسوم الطبية",
        addTag: "إضافة وسم",
        channel: "قناة التواصل",
        firstSeen: "تاريخ التسجيل الأول",
        lastInteraction: "آخر تواصل",
      },
    },
    bookings: {
      title: "المواعيد والحجوزات",
      subtitle: "المواعيد الحقيقية لعيادتك — المجدولة عبر ذكاء واتساب أو لوحة التحكم، بتوقيت الرياض الرسمي.",
      accessRestrictedTitle: "ليس لديك صلاحية للوصول إلى المواعيد.",
      accessRestrictedBody: "يرجى مراجعة مالك العيادة أو المسؤول لمنحك الصلاحية.",
      searchPlaceholder: "بحث برقم الحجز، الاسم، أو الهاتف...",
      allStatuses: "جميع الحالات",
      statuses: {
        requested: "مطلوب",
        confirmed: "مؤكد",
        completed: "مكتمل",
        cancelled: "ملغي",
        noShow: "لم يحضر",
      },
      views: {
        list: "عرض القائمة",
        day: "عرض اليوم",
      },
      newBooking: "حجز موعد جديد",
      columns: {
        ref: "الرقم المرجعي",
        patient: "المريض",
        service: "الخدمة الطبية",
        dateTime: "التاريخ والوقت",
        status: "الحالة",
        actions: "الإجراءات",
      },
      noAppointments: "لا توجد مواعيد مسجلة بعد.",
      noAppointmentsForFilters: "لا توجد مواعيد تطابق خيارات التصفية الحالية.",
      viewDetails: "عرض التفاصيل",
      modalTitle: "تفاصيل الموعد",
      patient: "المريض",
      service: "الخدمة",
      date: "التاريخ",
      time: "الوقت",
      status: "الحالة",
      source: "المصدر",
      notes: "الملاحظات",
      actions: {
        confirm: "تأكيد الموعد",
        cancel: "إلغاء الموعد",
        complete: "اكتمال الزيارة",
        noShow: "تسجيل عدم الحضور",
      },
      createModal: {
        title: "تسجيل موعد جديد",
        patientLabel: "المريض",
        selectPatient: "اختر المريض...",
        serviceLabel: "الخدمة الطبية",
        selectService: "اختر الخدمة...",
        dateLabel: "تاريخ الموعد",
        startTime: "وقت البدء",
        endTime: "وقت الانتهاء",
        notesLabel: "ملاحظات أو سبب الزيارة",
        notesPlaceholder: "أي ملاحظات إضافية بخصوص الموعد...",
        submit: "تأكيد وإنشاء الموعد",
        creating: "جارٍ حفظ الموعد...",
      },
      notifications: {
        created: "تم إنشاء الموعد بنجاح.",
        updated: "تم تحديث حالة الموعد بنجاح.",
        failedUpdate: "فشل تحديث حالة الموعد.",
        failedCreate: "فشل إنشاء الموعد.",
      },
    },
    inbox: {
      title: "صندوق المحادثات الموحد",
      subtitle: "متابعة فورية لمحادثات المرضى عبر واتساب والتدخل البشري عند الحاجة.",
      searchPlaceholder: "بحث في المحادثات...",
      filters: {
        all: "جميع المحادثات",
        open: "مفتوحة",
        needsStaff: "تحتاج موظفًا",
        closed: "مغلقة",
      },
      badges: {
        humanEmergency: "طوارئ تتطلب تدخلاً",
        humanNeeded: "مطلوب تدخل بشري",
      },
      noConversations: "لا توجد محادثات",
      noConversationsBody: "ستظهر محادثات المرضى فور إرسالهم رسائل عبر واتساب.",
      selectConversation: "اختر محادثة من القائمة لبدء القراءة والرد.",
      actions: {
        takeover: "استلام المحادثة (إيقاف الذكاء)",
        returnToAI: "إعادة للذكاء الاصطناعي",
        closeChat: "إغلاق المحادثة",
      },
      handoffAlert: {
        title: "طلب تدخل من الطاقم الطبي",
        description: "المريض يحتاج مساعدة مباشرة من موظف الاستقبال أو لديه حالة طارئة.",
      },
      inputPlaceholder: "اكتب رسالة إلى المريض (اضغط Enter للإرسال)...",
      send: "إرسال",
      patientContext: {
        title: "بيانات المريض",
        phone: "الهاتف",
        status: "حالة السجل",
        appointments: "المواعيد المسجلة",
        leadDetails: "معلومات الاستفسار",
        viewProfile: "فتح الملف الكامل 360",
      },
      messages: {
        failedToSend: "فشل إرسال الرسالة. يرجى المحاولة ثانية.",
        aiResponse: "رد تلقائي ذكي",
        staffReply: "رد الطاقم الطبي",
      },
    },
    services: {
      title: "الخدمات والأسعار",
      subtitle: "إدارة قائمة العلاجات والخدمات الطبية المتاحة لمرضى العيادة.",
      accessRestrictedTitle: "ليس لديك صلاحية للوصول إلى الخدمات.",
      accessRestrictedBody: "يرجى مراجعة المسؤول للحصول على صلاحيات دليل الخدمات.",
      addService: "إضافة خدمة جديدة",
      searchPlaceholder: "بحث عن خدمة...",
      columns: {
        name: "اسم الخدمة",
        department: "القسم الطبي",
        duration: "المدة",
        price: "السعر",
        deposit: "العربون",
        status: "الحالة",
        actions: "الإجراءات",
      },
      noServices: "لا توجد خدمات مضافة بعد.",
      minutes: "دقيقة",
      sar: "ر.س",
      consultationRequired: "تتطلب كشفًا مسبقًا",
      bookingEnabled: "حجز إلكتروني متاح",
      form: {
        newTitle: "إضافة خدمة علاجية جديدة",
        editTitle: "تعديل بيانات الخدمة",
        nameLabel: "اسم الخدمة",
        namePlaceholder: "مثال: تبييض أسنان احترافي",
        deptLabel: "القسم الطبي",
        selectDept: "اختر القسم...",
        durationLabel: "مدة الخدمة (بالدقائق)",
        priceLabel: "السعر (ر.س)",
        priceTypeLabel: "نوع السعر",
        priceTypes: {
          fixed: "سعر محدد ثابت",
          startingAt: "يبدأ من",
          custom: "حسب الحالة",
        },
        depositLabel: "مبلغ العربون المطلوب (ر.س)",
        descriptionLabel: "وصف الخدمة",
        descriptionPlaceholder: "تفاصيل الخدمة وتجهيزات المريض المطلوبة...",
        requiresConsultation: "تتطلب هذه الخدمة استشارة أو كشفًا أوليًا",
        bookingEnabled: "تمكين الحجز الفوري لهذه الخدمة",
        statusLabel: "حالة الخدمة",
        submitCreate: "حفظ وإضافة الخدمة",
        submitUpdate: "تحديث بيانات الخدمة",
      },
      deleteConfirm: {
        title: "حذف الخدمة",
        body: "هل أنت متأكد من رغبتك في حذف هذه الخدمة؟ لن يتمكن المرضى من حجزها بعد الآن.",
      },
      notices: {
        created: "تمت إضافة الخدمة بنجاح.",
        updated: "تم تحديث الخدمة بنجاح.",
        deleted: "تم حذف الخدمة بنجاح.",
      },
    },
    departments: {
      title: "الأقسام الطبية",
      subtitle: "تنظيم خدمات العيادة ضمن التخصصات والأقسام المتاحة للمرضى.",
      accessRestrictedTitle: "ليس لديك صلاحية للوصول إلى الأقسام.",
      accessRestrictedBody: "يرجى مراجعة المسؤول لمنحك صلاحيات إدارة الأقسام.",
      addDepartment: "إضافة قسم جديد",
      searchPlaceholder: "بحث عن قسم...",
      columns: {
        name: "اسم القسم",
        head: "رئيس القسم / المشرف",
        servicesCount: "عدد الخدمات",
        status: "الحالة",
        actions: "الإجراءات",
      },
      noDepartments: "لا توجد أقسام طبية مضافة بعد.",
      form: {
        newTitle: "إضافة قسم طبي جديد",
        editTitle: "تعديل بيانات القسم",
        nameLabel: "اسم القسم",
        namePlaceholder: "مثال: قسم تقويم وزراعة الأسنان",
        headLabel: "رئيس القسم أو الطبيب المشرف",
        headPlaceholder: "د. خالد السعدون",
        descriptionLabel: "وصف القسم",
        descriptionPlaceholder: "وصف مختصر لنطاق عمل هذا القسم...",
        statusLabel: "الحالة",
        submitCreate: "إضافة القسم",
        submitUpdate: "تحديث القسم",
      },
      deleteConfirm: {
        title: "حذف القسم الطبي",
        body: "هل أنت متأكد من حذف هذا القسم؟",
      },
      notices: {
        created: "تم إنشاء القسم الطبي بنجاح.",
        updated: "تم تحديث بيانات القسم بنجاح.",
        deleted: "تم حذف القسم بنجاح.",
      },
    },
    knowledge: {
      title: "قاعدة المعرفة الطبية",
      subtitle: "إدارة المقالات والمعلومات الإرشادية التي يعتمد عليها الذكاء الاصطناعي للإجابة على المرضى.",
      accessRestrictedTitle: "ليس لديك صلاحية للوصول إلى قاعدة المعرفة.",
      accessRestrictedBody: "راجع إدارة العيادة للحصول على إذن الاطلاع والتعديل.",
      addItem: "إضافة مقال معرفي",
      searchPlaceholder: "بحث في قاعدة المعرفة...",
      columns: {
        title: "العنوان",
        category: "التصنيف",
        department: "القسم",
        published: "حالة النشر",
        actions: "الإجراءات",
      },
      noItems: "لا توجد مقالات معرفية بعد.",
      form: {
        newTitle: "إضافة مقال معرفي جديد",
        editTitle: "تعديل مقال معرفي",
        titleLabel: "عنوان المقال",
        titlePlaceholder: "مثال: تعليمات ما بعد خلع الضرس",
        categoryLabel: "التصنيف",
        contentLabel: "المحتوى والإرشادات التفصيلية",
        contentPlaceholder: "اكتب الإرشادات الطبية الدقيقة التي يجب تزويد المريض بها...",
        publishedLabel: "نشر المقال ليستخدمه الذكاء الاصطناعي فورًا",
        submitCreate: "حفظ المقال المعرفي",
        submitUpdate: "تحديث المقال",
      },
      deleteConfirm: {
        title: "حذف المقال المعرفي",
        body: "هل أنت متأكد من حذف هذا المقال من قاعدة المعرفة؟",
      },
      notices: {
        created: "تمت إضافة المقال بنجاح.",
        updated: "تم تحديث المقال بنجاح.",
        deleted: "تم حذف المقال بنجاح.",
      },
    },
    faqs: {
      title: "الأسئلة الشائعة",
      subtitle: "الأسئلة الأكثر تكرارًا من المرضى — إجابة واحدة موثقة تُستخدم في كل مكان.",
      accessRestrictedTitle: "ليس لديك صلاحية للوصول إلى الأسئلة الشائعة.",
      accessRestrictedBody: "يرجى مراجعة المسؤول لمنحك الصلاحية اللازمة.",
      addFaq: "إضافة سؤال شائع",
      searchPlaceholder: "بحث في الأسئلة الشائعة...",
      columns: {
        question: "السؤال",
        category: "التصنيف",
        department: "القسم",
        actions: "الإجراءات",
      },
      noFaqs: "لا توجد أسئلة شائعة مضافة بعد.",
      form: {
        newTitle: "إضافة سؤال وإجابة جديدة",
        editTitle: "تعديل السؤال الشائع",
        questionLabel: "نص السؤال الشائع",
        questionPlaceholder: "مثال: هل يتوفر لديكم تأمين بوبا أو التعاونية؟",
        answerLabel: "الإجابة النموذجية المعتمدة",
        answerPlaceholder: "اكتب الإجابة المعتمدة التي سيتم إرسالها للمرضى...",
        categoryLabel: "التصنيف",
        deptLabel: "القسم المعني",
        submitCreate: "حفظ السؤال الشائع",
        submitUpdate: "تحديث السؤال",
      },
      deleteConfirm: {
        title: "حذف السؤال الشائع",
        body: "هل أنت متأكد من حذف هذا السؤال؟",
      },
      notices: {
        created: "تمت إضافة السؤال بنجاح.",
        updated: "تم تحديث السؤال بنجاح.",
        deleted: "تم حذف السؤال بنجاح.",
      },
    },
    whatsapp: {
      title: "تكامل واتساب الرسمي",
      subtitle: "إدارة خطوط وأرقام واتساب المرتبطة بعيادتك والاتصال المباشر مع المرضى.",
      accessRestrictedTitle: "ليس لديك صلاحية لإدارة تكامل واتساب.",
      accessRestrictedBody: "هذا القسم مخصص لمالكي العيادات والمسؤولين فقط.",
      notConfiguredTitle: "خدمة واتساب غير مهيأة بعد",
      notConfiguredBody: "يرجى تزويد مفاتيح الربط ورابط خادم واتساب من قبل مدير النظام لتفعيل الخدمة.",
      addInstance: "ربط رقم واتساب جديد",
      newInstanceTitle: "إضافة قناة واتساب جديدة",
      instanceNameLabel: "اسم القناة أو الفرع",
      instanceNamePlaceholder: "مثال: خط الاستقبال الرئيسي",
      qrModalTitle: "مسح رمز الاستجابة السريعة (QR Code)",
      qrInstructions: "افتح تطبيق واتساب على هاتفك > الأجهزة المرتبطة > ربط جهاز، ثم امسح الرمز أدناه:",
      qrConnecting: "جارٍ مزامنة الاتصال، يرجى الانتظار...",
      statuses: {
        connected: "متصل",
        connecting: "جارٍ الاتصال...",
        disconnected: "غير متصل",
        error: "يوجد خطأ",
        loggedOut: "تم تسجيل الخروج",
        created: "تم الإنشاء",
        notConfigured: "غير مهيأ",
      },
      actions: {
        connect: "مسح QR للاتصال",
        disconnect: "قطع الاتصال",
        restart: "إعادة التشغيل",
        refresh: "تحديث الرمز",
        delete: "حذف القناة",
      },
      aiReceptionistToggle: "تفعيل موظف الاستقبال الذكي",
      lastSeen: "آخر ظهور",
      phone: "الرقم",
      health: "حالة الخدمة",
      healthy: "ممتازة",
      degraded: "تحتاج متابعة",
      noInstances: "لا توجد أرقام واتساب مرتبطة بعد. اضغط على 'إضافة WhatsApp' للبدء.",
      addWhatsApp: "+ إضافة WhatsApp",
      connectWhatsApp: "ربط WhatsApp",
      channelNameLabel: "اسم القناة",
      channelNamePlaceholder: "واتساب العيادة الرئيسي",
      channelNameHelp: "اختر اسماً واضحاً لقناة واتساب لتمييزها بين الفروع والأقسام (مثال: واتساب العيادة الرئيسي).",
      branchLabel: "الفرع المرتبط",
      allBranches: "جميع الفروع (عام للعيادة)",
      openOnPhone: "افتح WhatsApp على هاتفك.",
      goToLinkedDevices: "اذهب إلى: الإعدادات ← الأجهزة المرتبطة ← ربط جهاز",
      scanBelow: "ثم امسح رمز QR الظاهر أدناه.",
      qrExpired: "انتهت صلاحية رمز QR",
      refreshQr: "تحديث الرمز",
      connectedSuccess: "تم ربط WhatsApp بنجاح",
      done: "تم",
      waitingForConnection: "بانتظار مسح الرمز والاتصال...",
      disconnectConfirmTitle: "فصل اتصال WhatsApp",
      disconnectConfirmPrompt: "هل أنت متأكد من رغبتك في فصل اتصال WhatsApp؟",
      disconnectConfirmDesc: "سيتم إيقاف المزامنة واستقبال الرسائل لهذا الرقم حتى إعادة ربطه مجدداً.",
      reconnect: "إعادة الاتصال",
      disconnect: "فصل الاتصال",
      planLimitReached: "لقد وصلت إلى الحد الأقصى لعدد أرقام WhatsApp المسموح بها في خطتك الحالية.",
      upgradePlan: "ترقية الخطة",
      unauthorizedBranch: "لا تملك صلاحية الوصول إلى هذا الفرع.",
      deleteConfirmTitle: "حذف قناة WhatsApp",
      deleteConfirmPrompt: "هل أنت متأكد من رغبتك في حذف هذا الرقم نهائياً؟",
      connectedAt: "تاريخ الاتصال",
      disconnectedAt: "تاريخ الانقطاع",
    },
    analytics: {
      title: "التحليلات والتقارير",
      subtitle: "مؤشرات أداء عيادتك الحقيقية — بيانات دقيقة من قاعدة البيانات مباشرة دون أرقام وهمية.",
      accessRestrictedTitle: "ليس لديك صلاحية للاطلاع على التحليلات.",
      accessRestrictedBody: "قسم التحليلات متاح لمالكي ومسؤولي العيادة فقط.",
      noDataTitle: "لا توجد بيانات كافية بعد",
      noDataBody: "ستظهر الرسوم البيانية والتحليلات الإحصائية فور بدء المحادثات وتسجيل المواعيد.",
      ranges: {
        all: "كافة الأوقات",
        today: "اليوم",
        sevenDays: "آخر 7 أيام",
        thirtyDays: "آخر 30 يومًا",
        ninetyDays: "آخر 90 يومًا",
        custom: "فترة مخصصة",
      },
      metrics: {
        conversations: "إجمالي المحادثات",
        open: "محادثات نشطة",
        pendingHandoff: "بانتظار الطاقم",
        closed: "محادثات مكتملة",
        inboundMessages: "الرسائل الواردة",
        outboundMessages: "الرسائل الصادرة",
        aiResponses: "ردود الذكاء الاصطناعي",
        failedOutbound: "رسائل تعذر إرسالها",
        appointments: "إجمالي المواعيد",
        requested: "طلبات حجز جديدة",
        confirmed: "مواعيد مؤكدة",
        completed: "كشوفات مكتملة",
        cancelled: "مواعيد ملغاة",
        noShow: "حالات عدم حضور",
      },
      sections: {
        conversationsOverTime: "حجم المحادثات عبر الوقت",
        aiAndHandoff: "كفاءة الذكاء الاصطناعي والتحويل البشري",
        aiHandled: "عالجها الذكاء بالكامل",
        handoffs: "حالات حُوّلت للطاقم",
        handoffReasons: "أسباب التحويل للطاقم",
        noHandoffs: "لا توجد تحويلات في هذه الفترة.",
        revenueAndPipeline: "الإيرادات والحجوزات المتوقعة",
        realizedFixed: "إيراد مؤكد محقق",
        realizedEst: "إيراد تقديري محقق",
        pipelineFixed: "حجوزات قادمة مؤكدة",
        pipelineEst: "حجوزات قادمة تقديرية",
        leadSources: "مصادر المرضى والاستفسارات",
        totalLeads: "إجمالي المرضى المستفسرين",
        topServices: "الخدمات الأكثر طلبًا",
        noServicesBooked: "لم يتم حجز خدمات خلال هذه الفترة.",
        whatsapp: "حالة قنوات واتساب",
        connected: "قنوات متصلة",
        disconnected: "قنوات مفصولة",
        totalInstances: "إجمالي القنوات",
        responseTimeTarget: "سرعة الاستجابة المستهدفة",
        targetDescription: "صُمم ClinicOS للرد على استفسار المريض في أقل من 10 ثوانٍ — العامل الحاسم لكسب المريض.",
        range: "الفترة المعروضة",
      },
    },
    ai: {
      title: "موظف الاستقبال الذكي",
      subtitle: "منصة اختبار محرك الاستقبال — معالجة النوايا، والبحث المعرفي، والأمان، والتحويل الإكلينيكي في كل رسالة.",
      accessRestrictedTitle: "ليس لديك صلاحية لاختبار موظف الاستقبال الذكي.",
      accessRestrictedBody: "الوصول مقتصر على مالكي العيادة والمسؤولين التقنيين.",
      environmentNotice: "بيئة تجريبية آمنة — جميع الاستجابات تعتمد على بيانات عيادتك دون إرسال أي رسائل حقيقية للمرضى.",
      provider: "المحرك الذكي",
      status: "حالة الاتصال",
      promptPlayground: "محاكي رسائل المرضى",
      testPatientMessage: "اكتب رسالة تجريبية كمريض...",
      simulateReceptionist: "تجربة الرد الذكي",
      simulating: "جارٍ تحليل الرسالة وتوليد الرد...",
      response: "استجابة موظف الاستقبال",
      detectedIntent: "النية المكتشفة",
      groundedSources: "المصادر المعتمدة من العيادة",
      handoffRequired: "هل تطلب تحويلاً لطبيب؟",
      safetyChecks: "فحوصات الأمان الطبي",
    },
    settings: {
      title: "إعدادات العيادة",
      subtitle: "الملف التعريفي، وساعات العمل، وقواعد المواعيد، والطاقم الطبي، والتكاملات.",
      accessRestrictedTitle: "ليس لديك صلاحية للوصول إلى الإعدادات.",
      accessRestrictedBody: "يرجى مراجعة مالك العيادة للحصول على الصلاحيات اللازمة.",
      clinicProfile: "الملف التعريفي للعيادة",
      clinicName: "اسم العيادة",
      plan: "الباقة الحالية",
      planSuffix: "المفعلة",
      profileNote: "يمكنك تحديث بيانات العيادة وشعارها المعتمد لدى المرضى.",
      workingHours: {
        title: "ساعات العمل الرسمية",
        subtitle: "حدد أوقات الدوام لكل يوم من أيام الأسبوع لحساب المواعيد المتاحة بدقة.",
        days: ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"],
        open: "وقت الفتح",
        close: "وقت الإغلاق",
        closed: "مغلق طوال اليوم",
        save: "حفظ ساعات العمل",
        saving: "جارٍ الحفظ...",
        success: "تم حفظ ساعات العمل بنجاح.",
        error: "فشل حفظ ساعات العمل.",
      },
      bookingRules: {
        title: "قواعد وشروط الحجز",
        subtitle: "ضبط مدة الجلسات، والفواصل الزمنية، والحدود القصوى للحجز المسبق.",
        leadTime: "الحد الأدنى للطلب المسبق (بالساعات)",
        leadTimeHours: "ساعة قبل الموعد",
        slotDuration: "المدة الافتراضية للجلسة (بالدقائق)",
        slotDurationMinutes: "دقيقة",
        bufferTime: "الوقت الفاصل بين كل موعدين (بالدقائق)",
        bufferMinutes: "دقيقة",
        maxAdvance: "الحد الأقصى للحجز المسبق (بالأيام)",
        maxAdvanceDays: "يومًا في المستقبل",
        cancellationCutoff: "مهلة إلغاء الموعد بدون رسوم (بالساعات)",
        cancellationCutoffHours: "ساعة قبل الموعد",
        autoConfirm: "التأكيد التلقائي لطلبات الحجز إذا كانت الفترة شاغرة",
        save: "حفظ قواعد الحجز",
        saving: "جارٍ الحفظ...",
        success: "تم حفظ قواعد الحجز بنجاح.",
        error: "فشل حفظ قواعد الحجز.",
      },
      team: {
        title: "فريق العمل والأطباء",
        columns: {
          name: "الاسم",
          role: "الدور والصلاحية",
          email: "البريد الإلكتروني",
        },
        noMembers: "لا يوجد أعضاء في الفريق بعد.",
        noMembersBody: "يمكنك دعوة موظفي الاستقبال والأطباء للمشاركة في إدارة العيادة.",
        restrictedTitle: "إدارة الفريق مقيدة",
        restrictedBody: "فقط المالك والمسؤول يمكنهما تعديل أعضاء الفريق.",
        invitationsNote: "إمكانية إرسال الدعوات المباشرة للطاقم الطبي متاحة لجميع أفراد الفريق.",
      },
      cards: {
        integrationsTitle: "تكامل واتساب المباشر",
        billingTitle: "الاشتراكات والباقات",
        billingDesc: "إدارة خطة اشتراك العيادة، ومتابعة الاستهلاك الفعلي للمحادثات، وترقية الباقة.",
        billingButton: "إدارة الاشتراك والفواتير ←",
        branchesTitle: "الفروع والمواقع الجغرافية",
        branchesDesc: "إدارة الفروع المتعددة، وتعيين الكادر الطبي لكل موقع، وتخصيص جداول العمل.",
        branchesButton: "إدارة فروع العيادة ←",
        auditTitle: "سجل التدقيق والأمان المؤسسي",
        auditDesc: "عرض سجل آمن وغير قابل للتعديل لجميع العمليات الإدارية والإكلينيكية الحساسة.",
        auditButton: "عرض سجل التدقيق ←",
        automationsTitle: "الأتمتة والإشعارات الذكية",
        automationsDesc: "تهيئة مسارات العمل الآلية، ورسائل تذكير المواعيد، وتنبيهات الطاقم الطبي.",
        automationsButton: "إدارة مسارات الأتمتة ←",
      },
    },
    billing: {
      title: "إدارة الاشتراك والفواتير",
      subtitle: "إدارة تفاصيل الباقة، وحصص الرسائل، وعدد الفروع، وعدد المقاعد المتاحة.",
      accessRestrictedTitle: "ليس لديك صلاحية للاطلاع على الفواتير.",
      accessRestrictedBody: "هذا القسم مخصص لمالك العيادة والمسؤول المالي.",
      backToSettings: "العودة إلى الإعدادات",
      activePlan: "الباقة المفعلة حاليًا",
      tierStarter: "باقة البداية",
      tierPro: "باقة العيادات الاحترافية",
      tierEnterprise: "باقة المراكز الطبية الكبرى",
      currentPeriod: "فترة الاشتراك الحالية",
      renewsOn: "تاريخ التجديد القادم",
      usageAndQuotas: "استهلاك الحصص والحدود التشغيلية",
      messagesQuota: "الرسائل الذكية المتضمنة",
      branchesQuota: "الفروع المسموح بها",
      seatsQuota: "مقاعد الطاقم الطبي",
      unlimited: "غير محدود",
      used: "مستخدم",
      upgradeButton: "ترقية الباقة الآن",
      manageSubscription: "إدارة وسيلة الدفع والاشتراك",
      statuses: {
        active: "نشط وسارٍ",
        trialing: "فترة تجريبية",
        pastDue: "متأخر الدفع",
        expired: "منتهي الصلاحية",
        suspended: "موقوف مؤقتًا",
      },
    },
    branches: {
      title: "فروع ومواقع العيادة",
      subtitle: "إدارة الفروع المتعددة، والمواقع الجغرافية، وساعات العمل الخاصة بكل موقع.",
      accessRestrictedTitle: "ليس لديك صلاحية للوصول إلى إدارة الفروع.",
      accessRestrictedBody: "يرجى مراجعة إدارة المركز لمنحك الصلاحية.",
      allBranches: "كافة الفروع",
      filterByBranch: "تصفية حسب الفرع",
      addBranch: "إضافة فرع جديد",
      quotaBanner: "الباقة المفعلة:",
      quotaReached: "وصلت للحد الأقصى لعدد الفروع في باقتك الحالية.",
      upgradeToMore: "قم بالترقية لإضافة فروع ومراكز جديدة.",
      configured: "فرع مهيأ",
      membersCount: "عدد الكادر",
      mainBranch: "الفرع الرئيسي",
      columns: {
        name: "اسم الفرع",
        code: "الرمز",
        city: "المدينة / الموقع",
        members: "الطاقم",
        status: "الحالة",
        actions: "الإجراءات",
      },
      modal: {
        newTitle: "إضافة فرع جديد للعيادة",
        nameLabel: "اسم الفرع",
        namePlaceholder: "مثال: فرع العليا الطبي",
        codeLabel: "رمز الفرع",
        codePlaceholder: "OLAYA",
        cityLabel: "المدينة أو المنطقة",
        cityPlaceholder: "الرياض",
        submit: "حفظ وإنشاء الفرع",
      },
    },
    automations: {
      title: "مسارات الأتمتة والإشعارات",
      subtitle: "إعداد التنبيهات التلقائية، ورسائل تذكير المواعيد، وتصعيد الحالات الطارئة.",
      accessRestrictedTitle: "ليس لديك صلاحية للوصول إلى الأتمتة.",
      accessRestrictedBody: "راجع المسؤول التقني للحصول على صلاحيات الأتمتة.",
      quotaBanner: "قواعد الأتمتة النشطة في عيادتك:",
      addRule: "إنشاء قاعدة جديدة",
      rulesList: "قواعد الأتمتة المسجلة",
      noRules: "لا توجد قواعد أتمتة مضافة بعد.",
      noRulesBody: "يمكنك إنشاء قواعد ذكية لإرسال تذكير بالموعد للمريض قبل 24 ساعة.",
      activeRules: "قواعد نشطة",
      trigger: "الحدث المشغّل",
      action: "الإجراء التلقائي",
      triggers: {
        leadCreated: "عند تسجيل مريض جديد",
        appointmentRequested: "عند طلب موعد جديد",
        appointmentConfirmed: "عند تأكيد الموعد",
        appointmentCancelled: "عند إلغاء الموعد",
        handoffRequested: "عند طلب تحويل بشري",
      },
      actionsList: {
        sendWhatsappMessage: "إرسال رسالة واتساب آلية",
        notifyStaff: "إرسال إشعار داخلي للطاقم",
        escalateEmergency: "تصعيد فوري كحالة طارئة",
      },
      statusActive: "مفعّلة",
      statusInactive: "معطّلة",
      quietHoursNotice: "أوقات الهدوء (Quiet Hours): مفعّلة تلقائيًا لحماية راحة المرضى من الرسائل الليلية.",
    },
    audit: {
      title: "سجل التدقيق والأمان المؤسسي",
      subtitle: "سجل توثيقي غير قابل للتعديل لجميع العمليات الإدارية، وتغييرات المواعيد، وإجراءات الأمان.",
      accessRestrictedTitle: "ليس لديك صلاحية للوصول إلى سجل التدقيق.",
      accessRestrictedBody: "هذا السجل يضم بيانات تشغيلية حساسة ومتاح لمالك العيادة فقط.",
      filterAction: "تصفية حسب نوع الإجراء",
      filterEntity: "تصفية حسب الكيان",
      filterDateFrom: "من تاريخ",
      filterDateTo: "إلى تاريخ",
      allActions: "جميع الإجراءات",
      allEntities: "جميع الكيانات",
      exportLogs: "تصدير السجل (CSV)",
      columns: {
        action: "الإجراء المنفذ",
        user: "المستخدم",
        entity: "الجهة المستهدفة",
        timestamp: "التاريخ والوقت",
        details: "التفاصيل الفنية",
      },
      noLogs: "لا توجد سجلات تدقيق مطابقة.",
      pagination: {
        previous: "السابق",
        next: "التالي",
        page: "صفحة",
      },
    },
    notifications: {
      title: "الإشعارات والتنبيهات",
      unread: "غير مقروء",
      markAllRead: "تحديد الكل كمقروء",
      loading: "جارٍ تحميل الإشعارات...",
      noNotifications: "لا توجد إشعارات جديدة حاليًا.",
    },
    marketing: {
      nav: {
        home: "الرئيسية",
        product: "المنتج",
        solutions: "الحلول",
        howItWorks: "كيف يعمل",
        pricing: "الأسعار",
        features: "المميزات",
        demo: "عرض تجريبي",
        security: "الأمان والخصوصية",
        contact: "اتصل بنا",
        signIn: "تسجيل الدخول",
        getStarted: "ابدأ الآن",
        language: "اللغة",
      },
      hero: {
        eyebrow: "التواصل الذكي مع المرضى بالذكاء الاصطناعي",
        title: "عيادتك لن تفوّت أي محادثة مع المرضى بعد اليوم.",
        subtitle: "يتولى ClinicOS إدارة محادثات المرضى عبر واتساب، ويجيب عن الاستفسارات، ويؤهل الحالات، ويحوّل المحادثات إلى مواعيد مؤكدة على مدار الساعة.",
        bookDemo: "احجز عرضاً توضيحياً",
        seeHowItWorks: "شاهد كيف يعمل",
        regionBadge: "مصمم خصيصاً للعيادات والمراكز الطبية في المملكة العربية السعودية والخليج العربي.",
      },
      trust: {
        roleBasedAccess: "صلاحيات دقيقة بحسب الأدوار",
        secureDataHandling: "معالجة بيانات مشفرة وآمنة",
        humanOversight: "إشراف بشري مستمر وتدخل فوري",
        controlledIntegrations: "تكاملات تقنية معتمدة وموثوقة",
        auditReady: "سجل تدقيق كامل للعمليات",
      },
      problem: {
        eyebrow: "التحدي الحقيقي",
        title: "كل رسالة بلا رد هي مريض محتمل لم يصل إلى عيادتك.",
        subtitle: "المرضى يتواصلون بالفعل عبر الرسائل. تفقد معظم العيادات مرضاها في الفجوة الزمنية بين السؤال والرد.",
        cards: [
          {
            title: "تأخر الردود",
            body: "ينشغل موظفو الاستقبال مع المراجعين. ينتظر المريض على الهاتف، وتتلاشى رغبته في الحجز خلال دقائق معدودة.",
          },
          {
            title: "أسئلة مكررة لا تنتهي",
            body: "الخدمات، الأسعار، أوقات العمل، الفروع المتاحة — الاستفسارات الروتينية ذاتها تتكرر مئات المرات يومياً.",
          },
          {
            title: "مواعيد وحجوزات ضائعة",
            body: "بحلول الوقت الذي يرد فيه أحد الموظفين، يكون المريض قد حجز موعده بالفعل لدى عيادة منافسة.",
          },
        ],
        flow: [
          "إعلان إنستغرام",
          "محادثة واتساب",
          "«كم تكلفة تقويم الأسنان؟»",
          "انتظار طويل...",
          "مريض ضائع",
        ],
        closing: "يستجيب ClinicOS فورياً وبذكاء بينما يتفرغ فريقك الطبي لرعاية المرضى.",
      },
      solution: {
        eyebrow: "الحل المتكامل",
        title: "طبقة ذكية واحدة بين عيادتك وكل محادثة مريض.",
        subtitle: "استقبال الرسالة ← فهم الطلب ← استجابة فورية ← تأهيل المريض ← طلب الحجز ← التحويل للفريق عند الحاجة.",
        workflowSteps: [
          "استقبال الرسالة",
          "فهم الاستفسار",
          "الرد الفوري",
          "تأهيل الحالة",
          "حجز الموعد",
          "التحويل البشري",
        ],
        humanAiEyebrow: "تكامل الإنسان والذكاء الاصطناعي",
        humanAiTitle: "الذكاء الاصطناعي يتولى المهام الروتينية. وفريقك يركز على ما يهم حقاً.",
        humanAiSubtitle: "لم يصمم ClinicOS ليحل محل فريق الاستقبال، بل ليزيل عنهم الأعباء التكرارية التي تستهلك وقتهم الثمين.",
        aiTitle: "يتولاه الذكاء الاصطناعي",
        teamTitle: "يتولاه فريق العيادة",
        aiTasks: [
          "الأسئلة الشائعة",
          "معلومات الخدمات والأسعار",
          "الفروع وساعات العمل",
          "مواعيد الأطباء المتاحة",
          "تأهيل المرضى الجدد",
          "المتابعات التلقائية",
        ],
        teamTasks: [
          "الحالات الطبية المعقدة",
          "الطلبات الخاصة والاستثنائية",
          "الاستشارات الطبية المباشرة",
          "كبار الشخصيات والمرضى المميزين",
        ],
      },
      productShowcase: {
        eyebrow: "عرض المنتج التفاعلي",
        title: "شاهد كيف تتحول المحادثة البسيطة إلى موعد مؤكد في العيادة.",
        subtitle: "بدون نماذج معقدة. بدون فترات انتظار طويلة. يفهم ClinicOS طلب المريض، ويؤهله بدقة، ويوجهه نحو إتمام الحجز فورياً بالعربية والإنجليزية.",
        points: [
          "استجابة فورية وتفاعلية على مدار 24 ساعة",
          "تأهيل منظم ودقيق لبيانات واحتياجات المريض",
          "توجيه ذكي نحو الخدمة والفرع المناسبين",
          "تحويل سلس وفوري للموظف المختص مع كامل السياق",
        ],
      },
      featureCards: {
        eyebrow: "المميزات التشغيلية",
        title: "كل ما يحتاجه مكتب الاستقبال العصري. بدون أي تعقيد فائض.",
        subtitle: "يركز ClinicOS بدقة على المهام التي تملأ جدول مواعيد عيادتك بالمرضى الحقيقيين.",
        cards: [
          {
            title: "استجابة فورية على مدار الساعة",
            body: "إجابة ذكية ودقيقة عن جميع استفسارات المرضى الروتينية في أي وقت من اليوم أو الليل.",
          },
          {
            title: "تأهيل كل محادثة",
            body: "فهم احتياجات المريض وجمع البيانات الحيوية قبل أن يتدخل فريق الاستقبال.",
          },
          {
            title: "تحويل المحادثات إلى حجوزات",
            body: "توجيه المريض خطوة بخطوة نحو الخدمة الصحيحة والفرع الملائم وتأكيد الموعد.",
          },
          {
            title: "حضور بشري عند الحاجة",
            body: "تحويل فوري وهادئ للمحادثات الحساسة أو المعقدة إلى الفريق مع كامل سجل المحادثة.",
          },
        ],
      },
      dashboardPreview: {
        eyebrow: "النتائج التشغيلية",
        title: "أداء تواصل عيادتك قابل للقياس والتحليل بنظرة واحدة.",
        subtitle: "المحادثات، المرضى المؤهلون، طلبات الحجز، والتحويلات البشرية — الأرقام الحقيقية التي يحتاجها مدير العيادة في لوحة موحدة وهادئة.",
        goodMorning: "صباح الخير",
        overview: "نظرة عامة على العيادة",
        live: "مباشر",
        recentActivity: "أحدث النشاطات",
        sampleDataNote: "واجهة توضيحية ببيانات تجريبية تحاكي تشغيل العيادات الحقيقية.",
        sideNav: {
          overview: "نظرة عامة",
          inbox: "صندوق المحادثات",
          leads: "سجل المرضى",
          bookings: "المواعيد",
          analytics: "التحليلات",
          settings: "الإعدادات",
        },
        metrics: [
          { label: "إجمالي المحادثات", value: "1,284" },
          { label: "مرضى مؤهلون", value: "436" },
          { label: "طلبات الحجز", value: "182" },
          { label: "التحويلات لفريق العمل", value: "74" },
          { label: "متوسط وقت الرد", value: "<10 ثوانٍ" },
        ],
        recentRows: [
          { label: "مريض جديد مسجل", status: "متفاعل", tone: "neutral" },
          { label: "طلب حجز موعد كشف", status: "مؤهل", tone: "success" },
          { label: "تحويل محادثة للمكتب", status: "مع الموظف", tone: "navy" },
          { label: "تأكيد موعد العيادة", status: "محجوز", tone: "success" },
        ],
      },
      howItWorks: {
        eyebrow: "آلية العمل",
        title: "من أول رسالة واتساب إلى موعد مؤكد في العيادة — في ثلاث خطوات بسيطة.",
        steps: [
          {
            num: "01",
            title: "الاستقبال الفوري",
            body: "يستقبل النظام رسائل المرضى القادمة من الإعلانات ومواقع التواصل وموقع العيادة مباشرة في واتساب.",
          },
          {
            num: "02",
            title: "الفهم والتأهيل",
            body: "يحلل الذكاء الاصطناعي ما يحتاجه المريض، ويحدد الخدمة والتوقيت المناسب ويجمع التفاصيل الهامة بهدوء.",
          },
          {
            num: "03",
            title: "تأكيد الحجز أو الإسناد",
            body: "يوجه المحادثة المؤهلة إلى طلب موعد مؤكد أو يحيلها بسلاسة للموظف المختص مع كامل السياق.",
          },
        ],
        storyChain: ["استقبال الرسالة", "فهم الاحتياج", "تأهيل الحالة", "حجز الموعد"],
      },
      useCases: {
        eyebrow: "حلول مخصصة للقطاع الطبي",
        title: "مصمم للعيادات التي لا تتوقف محادثاتها مع المرضى.",
        subtitle: "منصة واحدة متكاملة، مصممة بدقة حول الطريقة التي تتواصل بها العيادات السعودية والخليجية واقعياً.",
        cases: [
          {
            title: "عيادات ومجمعات طب الأسنان",
            body: "تحويل استفسارات تقويم وزراعة وتجميل الأسنان على واتساب إلى مواعيد كشف مؤكدة.",
          },
          {
            title: "المراكز والمجمعات الطبية",
            body: "توجيه المرضى إلى العيادة التخصصية والفرع والطبيب المناسب بسلاسة ودون انتظار.",
          },
          {
            title: "سلاسل العيادات متعددة الفروع",
            body: "تمكين كل مريض من اختيار الفرع الأقرب وتوزيع المواعيد بذكاء وفق الطاقة الاستيعابية لكل موقع.",
          },
        ],
      },
      pricing: {
        eyebrow: "خطط الأسعار",
        title: "أسعار واضحة وشفافة لعيادات جادة في نموها.",
        subtitle: "ابدأ بفرع واحد لعيادتك، وتوسع إلى مجموعة فروع متعددة متى ما كنت جاهزاً للانطلاق.",
        mostPopular: "الأكثر طلباً",
        custom: "مخصص",
        month: "/ شهرياً",
        tiers: [
          {
            name: "الأساسية (Starter)",
            desc: "مثالية للعيادات الفردية ذات الفرع الواحد",
            price: "799 ر.س",
            suffix: "/ شهرياً",
            cta: "احجز عرضاً توضيحياً",
          },
          {
            name: "المتقدمة (Pro)",
            desc: "للعيادات والمراكز سريعة النمو",
            price: "1,499 ر.س",
            suffix: "/ شهرياً",
            cta: "احجز عرضاً توضيحياً",
            popular: true,
          },
          {
            name: "المؤسسات (Enterprise)",
            desc: "لسلاسل العيادات ومجموعات المراكز الطبية",
            price: null,
            suffix: "",
            cta: "تواصل مع المبيعات",
          },
        ],
        features: {
          humanHandoff: "التحويل البشري الفوري متضمن",
          secureData: "معالجة بيانات صحية مشفرة بالكامل",
          roleBased: "صلاحيات دقيقة متعددة المستويات للأدوار",
        },
        disclaimer: "أسعار إطلاق خاصة لشركائنا الأوائل من العيادات — تسعير مقترح وفق خطط الشراكة والتشغيل المعتمدة.",
      },
      faqs: {
        eyebrow: "الأسئلة الشائعة",
        title: "أهم الأسئلة التي يطرحها أصحاب ومديرو العيادات.",
        items: [
          {
            q: "هل يحل ClinicOS محل موظفي الاستقبال في العيادة؟",
            a: "بالتأكيد لا. يتولى ClinicOS المهام الروتينية المجهدة — مثل إجابة الأسئلة الشائعة، ساعات العمل، مواقع الفروع، والاستفسارات العامة — بينما يحيل الحالات الخاصة والمعقدة إلى فريق الاستقبال مع كامل ملخص وسياق المحادثة. الذكاء الاصطناعي يتكفل بالروتين، وفريقك يتفرغ لما يصنع الفارق الحقيقي.",
          },
          {
            q: "ما هي القنوات التي يعمل عليها النظام؟",
            a: "يعمل ClinicOS بشكل أساسي عبر تطبيق واتساب (WhatsApp-First). يتواصل المرضى مع العيادة من خلال التطبيق المفضل والمألوف لديهم دون الحاجة لتحميل أي تطبيقات جديدة.",
          },
          {
            q: "هل يدعم النظام المحادثات باللغة العربية الطبيعية واللهجات؟",
            a: "نعم. صُمم ClinicOS خصيصاً ليفهم العربية الفصحى واللهجات الخليجية والسعودية المستخدمة يومياً، ويدير المحادثات بالعربية والإنجليزية بسلاسة تامة.",
          },
          {
            q: "لدينا عدة فروع للعيادة، هل يدعم النظام توزيع المرضى؟",
            a: "نعم، يدعم النظام إدارة الفروع المتعددة بكفاءة عالية، حيث يتم توجيه كل مريض إلى الفرع والعيادة والخدمة الأنسب بناءً على موقعه وتوفر المواعيد.",
          },
          {
            q: "هل يمكن ربط النظام ببرنامج المواعيد الحالي للعيادة؟",
            a: "صُممت معمارية ClinicOS لتتكامل بسلاسة مع أنظمة الحجز وإدارة العيادات (PMS/HIS). لا نعلن عن أي ربط مسبق دون تنفيذه وتجريبه واختباره بالكامل مع فريق العيادة التقني.",
          },
          {
            q: "كيف يمكننا البدء وتجربة النظام؟",
            a: "يمكنك طلب عرض توضيحي مباشر عبر صفحة الاتصال، وسيقوم أحد ممثلي فريقنا المتخصص بالتواصل معكم خلال يوم عمل واحد لتجهيز العرض وفق خدمات عيادتكم.",
          },
        ],
      },
      ctaBand: {
        defaultTitle: "مريضك القادم قد يكون بانتظار الرد على واتساب الآن.",
        defaultSub: "شاهد كيف يستجيب ClinicOS، يؤهل الحالة، ويقود المريض نحو الحجز — مباشرة في العرض التفاعلي.",
        bookDemo: "احجز عرضاً توضيحياً",
        seeInAction: "شاهد النظام قيد التشغيل ←",
      },
      footer: {
        description: "منصة التواصل الذكي مع المرضى بالذكاء الاصطناعي للعيادات والمراكز الطبية الحديثة.",
        builtFor: "مصممة خصيصاً للعمليات الطبية والصحية المعاصرة.",
        columns: {
          product: "المنتج",
          company: "الشركة",
          legal: "الشروط والخصوصية",
        },
        copyright: "ClinicOS™. جميع الحقوق محفوظة.",
        tagline: "إدارة عيادتك بذكاء لمستقبل صحي أفضل.",
      },
      subpages: {
        pricing: {
          eyebrow: "خطط الأسعار",
          title: "خطط مرنة تنمو وتتوسع مع نمو عيادتك.",
          sub: "من عيادة فردية واحدة إلى شبكة مراكز طبية متعددة الفروع — منصة واحدة موحدة لكل محادثات مرضاك.",
          assurances: [
            "التحويل البشري الفوري متضمن",
            "معالجة بيانات صحية مشفرة بالكامل",
            "صلاحيات دقيقة متعددة المستويات للأدوار",
          ],
          ctaTitle: "ألست متأكداً أي باقة تناسب عيادتك؟",
          ctaSub: "تحدث مع مستشارينا — سنقوم بمطابقة ClinicOS مع دورة عمل عيادتك في جلسة واحدة.",
          talkToSales: "تحدث مع المبيعات",
          tryDemo: "جرّب العرض التفاعلي ←",
        },
        howItWorks: {
          eyebrow: "كيف يعمل النظام",
          title: "من الترحيب الأول إلى تأكيد الموعد، خطوة بخطوة.",
          sub: "تدفق سلس ومستمر — بدون نماذج ورقية مطولة، وبدون رسائل استفسار متروكة بلا رد.",
          steps: [
            {
              num: "01",
              title: "يرسل المريض رسالة استفسار.",
              body: "سواء من إعلان رقمي أو صفحة تواصل أو موقع العيادة — تصل رسالته مباشرة إلى واتساب العيادة.",
            },
            {
              num: "02",
              title: "يستجيب ClinicOS بشكل فوري.",
              body: "بلا انتظار وبلا إضاعة لفرص الحجز. يُرسل الرد المخصص والدقيق خلال ثوانٍ معدودة.",
            },
            {
              num: "03",
              title: "تتحول المحادثة إلى بيانات منظمة.",
              body: "يتم تحديد الخدمة الطبية والفرع والوقت المناسب وتوثيق نية الحجز كبيانات مريض مهيكلة.",
            },
            {
              num: "04",
              title: "يتقدم المريض نحو إتمام الحجز.",
              body: "يتم توجيه المحادثة المؤهلة نحو طلب موعد عيادة محدد وجاهز للتأكيد النهائي.",
            },
            {
              num: "05",
              title: "يتدخل فريقك عند الحاجة للرعاية المباشرة.",
              body: "الحالات الطبية الخاصة والأسئلة السريرية الدقيقة تنتقل فورياً للموظف مع كامل تاريخ المحادثة.",
            },
          ],
          closing: [
            "انتظار أقل للمرضى.",
            "أعباء تكرارية أقل لفريقك.",
            "مواعيد عيادة مؤكدة أكثر.",
          ],
          closingPunchline: "هذا هو جوهر ما نقدمه لعيادتك.",
        },
        features: {
          eyebrow: "أنظمة المنصة",
          title: "خمسة أنظمة متكاملة. طبقة هادئة واحدة بين عيادتك وكل محادثة مريض.",
          sub: "ليست مجرد مزايا متفرقة — بل خمسة أنظمة تشغيلية مركزة تدير العمل الحقيقي للعيادات.",
          systems: [
            {
              title: "التواصل الذكي بالذكاء الاصطناعي",
              systemNumber: "النظام 01",
              points: [
                "محادثات ذكية عبر واتساب",
                "جاهزية مستمرة على مدار الساعة",
                "محادثات عربية طبيعية وسلسة",
                "أتمتة إجابات الأسئلة المتكررة",
              ],
            },
            {
              title: "تحويل وتأهيل المرضى",
              systemNumber: "النظام 02",
              points: [
                "تأهيل منظم لاستفسارات المرضى",
                "اكتشاف دقيق لنية الحجز والاهتمام",
                "اختيار الخدمة الطبية الملائمة",
                "توجيه ذكي نحو الفرع الأنسب",
              ],
            },
            {
              title: "إدارة عمليات المواعيد",
              systemNumber: "النظام 03",
              points: [
                "استقبال طلبات حجز المواعيد",
                "تذكير المرضى بمواعيدهم مسبقاً",
                "متابعة ما بعد الكشف والاستشارة",
                "الحد الفعّال من تخلف المرضى عن الحضور",
              ],
            },
            {
              title: "التعاون المشترك لفريق العمل",
              systemNumber: "النظام 04",
              points: [
                "تحويل بشري سلس وفوري",
                "سجل كامل وتاريخ المحادثة",
                "متابعة حالة المريض وتصنيفه",
                "تنبيهات داخلية فورية للموظفين",
              ],
            },
            {
              title: "التحليلات والمؤشرات التشغيلية",
              systemNumber: "النظام 05",
              points: [
                "إحصائيات دقيقة للمحادثات",
                "معدل تحويل المرضى المؤهلين",
                "نسبة طلبات المواعيد المنجزة",
                "معدلات سرعة استجابة العيادة",
              ],
            },
          ],
          ctaTitle: "شاهد كيف تعمل جميع هذه الأنظمة في تناغم تام.",
          ctaSub: "يوضح العرض التفاعلي مراحل التأهيل والحجز والتحويل البشري في محادثة واحدة متكاملة.",
        },
        product: {
          eyebrow: "المنتج",
          title: "موظف الاستقبال الذكي المصمم خصيصاً للعيادات المعاصرة.",
          sub: "طبقة تواصل ذكية موحدة لكل محادثة مريض — من الاستفسار الأولي حتى تأكيد الموعد، مع بقاء فريقك متحكماً دائماً.",
          modules: [
            {
              num: "01",
              title: "المحادثات الذكية بالذكاء الاصطناعي",
              intro: "يتولى المساعد الذكي الإجابة عن التساؤلات التي يكررها فريق الاستقبال يومياً — فورياً وبلغة عربية طبيعية وواضحة.",
              items: [
                "خدمات العيادة وإجراءاتها",
                "قوائم الأسعار وباقات العلاج المعتمدة",
                "الأسئلة الشائعة حول الاستعداد للكشف",
                "مواقع الفروع والعناوين الجغرافية",
                "أوقات الدوام الرسمي في كل قسم",
                "الاستفسارات العامة ومواعيد العيادات",
              ],
            },
            {
              num: "02",
              title: "تأهيل وتصنيف المرضى",
              intro: "أكثر من مجرد سؤال وجواب: كل محادثة تتحول إلى بطاقة مريض مهيكلة تتيح لفريقك اتخاذ الإجراء المناسب فوراً.",
              items: ["الخدمة المطلوبة", "الفرع المفضل", "الوقت المناسب للكشف", "درجة الاستعجال والنية"],
              statusFlow: ["جديد", "متفاعل", "مؤهل", "طُلب موعد", "محجوز"],
            },
            {
              num: "03",
              title: "مسار حجز المواعيد",
              intro: "مسار موجه وسلس ينقل اهتمام المريض إلى طلب موعد محدد — يُسلّم لفريق العيادة لاعتماده وتأكيده النهائي.",
              flow: ["المريض", "الخدمة", "الفرع", "الوقت المفضل", "طلب الموعد"],
              note: "توجّه جميع الطلبات لموظفي العيادة للتأكيد — لا يتم اعتماد الحجز تلقائياً دون إشراف.",
            },
            {
              num: "04",
              title: "الإسناد والتحويل البشري",
              intro: "الذكاء الاصطناعي يدعم فريقك ولا يلغيه. المحادثات الحساسة والمعقدة تنتقل للأطباء والإداريين مع سياقها الكامل.",
              quote: "الذكاء الاصطناعي يتكفل بالمحادثات الروتينية، بينما يتفرغ فريقك للمحادثات ذات القيمة الإنسانية والسريرية.",
              items: ["بناءً على طلب المريض المباشر", "عند عدم التأكد من الإجابة السريرية", "الطلبات والشكاوى الحساسة"],
            },
            {
              num: "05",
              title: "التحليلات والمؤشرات",
              intro: "مؤشرات تشغيلية حقيقية ومعتمدة فقط — ما تحتاجه عيادتك لاتخاذ قرارات تحسين الأداء ورفع معدل الإشغال.",
              metrics: true,
            },
          ],
        },
        security: {
          eyebrow: "الأمان والخصوصية",
          title: "أمان البيانات والامتثال الصحي",
          sub: "معايير هندسية صارمة لحماية محادثات وبيانات العيادات والمرضى — موثقة بوضوح ودون ادعاء شهادات لم نحصل عليها بعد.",
          baselineNote: "بُني ClinicOS ليلائم متطلبات القطاع الصحي الحساسة. نطبق معايير هندسية دقيقة: مبدأ الامتيازات الأقل، والتحقق الصارم من الصلاحيات بالخادم، وعزل بيانات كل عيادة في بيئة مستقلة، وتشفير البيانات أثناء النقل، وسجلات تدقيق كاملة غير قابلة للتعديل.",
          practices: [
            {
              title: "تشفير البيانات أثناء النقل",
              body: "تُشفّر جميع البيانات المنقولة عبر كل الاتصالات والواجهات باستخدام أحدث بروتوكولات الأمان القياسية.",
            },
            {
              title: "التحكم في الوصول والأدوار",
              body: "صلاحيات دقيقة بحسب الأدوار تضمن ألا يرى موظف العيادة إلا البيانات المصرح له بالاطلاع عليها فقط.",
            },
            {
              title: "بنية تحتية آمنة ومحصنة",
              body: "استضافة متقدمة ومحمية مع تكاملات برمجية مراجعة ومقيدة بأعلى معايير الحماية.",
            },
            {
              title: "إشراف بشري مستمر",
              body: "يبقى الكادر البشري هو صاحب القرار النهائي. يرفع الذكاء الاصطناعي الحالات الحساسة — ويتخذ الإنسان القرار.",
            },
            {
              title: "سياسات الاحتفاظ بالبيانات وحذفها",
              body: "إجراءات واضحة للاحتفاظ بالبيانات وحذفها عند الطلب بما يتوافق مع الأنظمة الصحية وحقوق المرضى.",
            },
          ],
          certificationsTitle: "الشهادات والاعتمادات الرسمية",
          certificationsBody: "لا ندعي أي شهادة امتثال لم نحصل عليها رسمياً بعد. عند الحصول على أي اعتماد رسمي، سيتم إدراجه هنا بشفافية مع رابط التحقق.",
          honestyByDefault: "الشفافية والمصداقية كمعيار أساسي",
          ctaTitle: "لديك استفسار حول كيفية حماية بيانات عيادتك؟",
          ctaSub: "تواصل معنا مباشرة — سيسعد فريقنا الهندسي بمناقشة المعمارية الأمنية مع فريق تقنية المعلومات لديكم.",
          contactUs: "تواصل معنا",
          seeProduct: "استكشف المنتج ←",
        },
        contact: {
          eyebrow: "تواصل معنا",
          title: "لنجعل تواصل عيادتك مع المرضى أكثر ذكاءً وفاعلية.",
          sub: "أخبرنا قليلاً عن عيادتك وفروعك — وسنجهز عرضاً توضيحياً مخصصاً يتناسب مع دورة عملكم.",
          fastResponse: "استجابة سريعة",
          fastResponseSub: "يرد فريقنا المتخصص عادةً خلال يوم عمل واحد.",
          whatHappensNext: "ما هي الخطوة القادمة؟",
          steps: [
            "نراجع دورة العمل الحالية لمحادثات واتساب في عيادتك.",
            "نقدم لك عرضاً عملياً حياً معداً لخدمات عيادتك وفروعك.",
            "إذا وجدتم النظام مناسباً، نضع خطة انطلاق سلسة وتدريجية مع فريقكم.",
          ],
          privacyNotice: "نجمع فقط المعلومات الضرورية لإعداد العرض التوضيحي. يمكنك مراجعة صفحات",
          privacyLink: "سياسة الخصوصية",
          securityLink: "الأمان",
          andWord: "و",
          form: {
            nameLabel: "الاسم الكريم",
            namePlaceholder: "د. عبد الله الأحمد",
            clinicLabel: "اسم العيادة أو المركز الطبي",
            clinicPlaceholder: "عيادات النور لطب الأسنان",
            emailLabel: "البريد الإلكتروني للعمل",
            emailPlaceholder: "doctor@clinic.com",
            whatsappLabel: "رقم الواتساب للتواصل",
            whatsappPlaceholder: "+966 5X XXX XXXX",
            locationsLabel: "عدد الفروع أو المواقع",
            locationsPlaceholder: "اختر عدد الفروع",
            locationsOptions: ["فرع واحد", "فرعان إلى 3 فروع", "4 إلى 10 فروع", "أكثر من 10 فروع"],
            messageLabel: "رسالة أو ملاحظة إضافية (اختياري)",
            messagePlaceholder: "أخبرنا عن أبرز التحديات التي تواجهونها في إدارة محادثات المرضى...",
            submit: "طلب العرض التوضيحي",
            submitting: "جارٍ إرسال الطلب...",
            errors: {
              name: "يرجى كتابة الاسم.",
              clinic: "يرجى كتابة اسم العيادة أو المركز.",
              email: "يرجى كتابة بريد إلكتروني صالح للعمل.",
            },
            success: {
              title: "تم استلام طلبكم بنجاح.",
              description: "شكراً لاهتمامكم — سيتواصل معكم أحد مستشارينا خلال يوم عمل واحد لتنسيق موعد العرض التوضيحي.",
            },
          },
        },
        demo: {
          eyebrow: "العرض التوضيحي التفاعلي",
          title: "شاهد ClinicOS في تجربة حية ومباشرة.",
          sub: "اضغط على زر البدء وشاهد كيف تسير محادثة المريض الحقيقية — نفس التجربة التي سيعيشها مرضاك على واتساب.",
          stages: [
            "رسالة المريض",
            "رد الذكاء الاصطناعي",
            "تحديد الخدمة",
            "اختيار الفرع",
            "طلب الحجز",
            "تأكيد الاستلام",
            "التحويل للموظف",
          ],
          startConversation: "بدء المحادثة التفاعلية",
          replay: "إعادة التشغيل",
          disclaimer: "محادثة محاكاة توضيحية — ليست متصلة بحساب واتساب مباشر.",
          checksTitle: "ما الذي أنجزه ClinicOS في هذه المحادثة؟",
          checks: [
            "التعرف على نية المريض فورياً",
            "الإجابة الدقيقة عن السؤال الطبي",
            "تأهيل المريض وجمع تفاصيل طلبه",
            "توجيهه نحو خطوات حجز الموعد",
            "تجهيز بطاقة المريض للتحويل البشري",
          ],
          summary: "هذا هو المسار الفعلي الذي يمر به مرضاك — باللغة العربية، عبر واتساب، على مدار الساعة. المحادثات المعقدة تخرج من المسار لتصل مباشرة إلى فريق الاستقبال.",
          ctaTitle: "ترغب بتشغيل هذا النظام على واتساب عيادتك؟",
          ctaSub: "احجز موعد عرض توضيحي وسنريك إياه مباشرة على خدمات عيادتك.",
        },
        privacy: {
          eyebrow: "الشؤون القانونية",
          title: "سياسة الخصوصية",
          lastUpdated: "آخر تحديث: 25 أغسطس 2026",
          sections: [
            {
              title: "نظرة عامة",
              body: "يقدم هذا الموقع التعريفي منصة ClinicOS للتواصل الذكي مع المرضى بالعيادات والمراكز الطبية. توضح هذه السياسة كيفية التعامل مع المعلومات التي يتم تقديمها عبر الموقع — وبشكل خاص نموذج طلب العرض التوضيحي.",
            },
            {
              title: "البيانات التي نجمعها",
              body: "عند طلب عرض توضيحي، قد تزودنا بـ: اسمك، واسم العيادة، وبريدك الإلكتروني المهني، ورقم الواتساب، وعدد الفروع، ورسالة اختيارية. لا نقوم بجمع أي بيانات إضافية أخرى عبر هذا الموقع التسويقي.",
            },
            {
              title: "كيف نستخدم بياناتك",
              body: "نستخدم هذه المعلومات حصرياً للرد على استفسارك، وإعداد وجدولة العرض التوضيحي، والمتابعة المهنية ذات الصلة بطلبك. نحن لا نبيع البيانات الشخصية مطلقاً، ولا نرسل رسائل تسويقية غير مرغوب فيها دون موافقتك.",
            },
            {
              title: "الاحتفاظ بالبيانات وحذفها",
              body: "نحتفظ ببيانات الاستفسار للمدة اللازمة فقط لمعالجة طلبك وإجراء المتابعة المهنية. يمكنك طلب حذف بياناتك نهائياً في أي وقت عبر التواصل معنا من خلال صفحة الاتصال.",
            },
            {
              title: "معايير الأمان والحماية",
              body: "نطبق نفس المعايير الهندسية الصارمة عبر كافة أجزاء المنصة: اتصالات مشفرة، وصلاحيات وصول دقيقة، ومعالجة حذرة ومسؤولة للبيانات. يرجى مراجعة صفحة الأمان للاطلاع على التفاصيل الفنية.",
            },
            {
              title: "التحديثات والتعديلات",
              body: "في حال تم إجراء أي تعديل جوهري على هذه السياسة، سنقوم بتحديث هذه الصفحة ومراجعة تاريخ التحديث الموضح أدناه.",
            },
          ],
          contactTitle: "التواصل والاستفسار",
          contactBody: "لأي استفسار أو طلب يتعلق بالخصوصية وحماية البيانات، يرجى",
          contactLink: "التواصل معنا",
        },
        terms: {
          eyebrow: "الشؤون القانونية",
          title: "شروط الخدمة والاستخدام",
          lastUpdated: "آخر تحديث: 25 أغسطس 2026",
          sections: [
            {
              title: "حول هذه الشروط",
              body: "تحكم هذه الشروط استخدامك لهذا الموقع الإلكتروني التسويقي. وهي لا تحل محل اتفاقية تقديم الخدمة: يخضع استخدام ClinicOS كنظام برمجي سحابي لاتفاقية خدمة خطية منفصلة وموقعة بين عيادتكم والمنصة.",
            },
            {
              title: "الاستخدام المقبول",
              body: "يجب استخدام هذا الموقع بشكل قانوني ومهني. يُحظر تماماً محاولة تعطيل الموقع، أو فحصه أمنياً دون تصريح رسمي، أو تقديم بيانات مضللة عبر نماذج الاتصال.",
            },
            {
              title: "عدم تقديم استشارات طبية",
              body: "ClinicOS هي أداة تقنية وتشغيلية لإدارة التواصل والمواعيد. المنصة لا تقدم أي استشارات أو تشخيصات أو علاجات طبية، ولا تحل محل الأطباء والممارسين الصحيين. المحتوى المعروض في التجارب هو لأغراض التوضيح فقط.",
            },
            {
              title: "المحتوى التوضيحي والتجريبي",
              body: "المحادثات ولوحات التحكم والأرقام المعروضة في هذا الموقع هي عروض محاكاة ببيانات توضيحية وليست أنظمة سريرية حية، ولا تُعد ضمانات لأداء تجاري محدد.",
            },
            {
              title: "الأسعار والتكاليف",
              body: "الأسعار المعروضة على الموقع هي أسعار إطلاق مقترحة وقد تخضع للتحديث والتعديل. يتم تأكيد الأسعار النهائية الرسمية في اتفاقية الخدمة قبل أي التزام مالي.",
            },
            {
              title: "الملكية الفكرية",
              body: "اسم ClinicOS وشعارها وواجهات الاستخدام ومحتوى الموقع مملوكة حصرياً للجهة المالكة للمنصة، ولا يجوز نسخها أو إعادة استخدامها دون إذن خطي مسبق.",
            },
            {
              title: "تعديل الشروط",
              body: "نحتفظ بالحق في تحديث هذه الشروط مع تطور المنتج والخدمات. سيتم نشر التعديلات الجوهرية على هذه الصفحة مع تحديث التاريخ المرجعي.",
            },
          ],
          contactTitle: "التواصل والاستفسار",
          contactBody: "إذا كانت لديك أي أسئلة حول شروط الخدمة، يسعدنا",
          contactLink: "تواصلك معنا",
        },
      },
      whatsapp: {
        online: "متصل الآن",
        typeMessage: "اكتب رسالة...",
      },
    },
  },
  en: {
    common: {
      save: "Save",
      saved: "Saved",
      saving: "Saving...",
      cancel: "Cancel",
      delete: "Delete",
      edit: "Edit",
      create: "Create",
      add: "Add",
      search: "Search...",
      filter: "Filter",
      refresh: "Refresh",
      actions: "Actions",
      status: "Status",
      active: "Active",
      inactive: "Inactive",
      draft: "Draft",
      archived: "Archived",
      loading: "Loading...",
      noData: "No data yet",
      back: "Back",
      confirm: "Confirm",
      all: "All",
      view: "View",
      date: "Date",
      time: "Time",
      phone: "Phone",
      email: "Email",
      name: "Name",
      branch: "Branch",
      notes: "Notes",
      switchLanguage: "Switch language",
      export: "Export",
      close: "Close",
      reset: "Reset",
      details: "Details",
      options: "Options",
      unknown: "Unknown",
      yes: "Yes",
      no: "No",
      none: "None",
      total: "Total",
      role: "Role",
      description: "Description",
      category: "Category",
      priority: "Priority",
      type: "Type",
      required: "Required",
      optional: "Optional",
      error: "Error",
      success: "Success",
      allStatuses: "All statuses",
      viewAll: "View all",
      plan: "plan",
      roles: {
        owner: "Owner",
        admin: "Administrator",
        staff: "Staff",
        receptionist: "Receptionist",
        doctor: "Doctor",
      },
    },
    brand: {
      name: "ClinicOS",
      tagline: "Smarter Care. Healthier Tomorrow.",
      subtitle: "AI patient communication for modern clinics.",
      smarterCare: "Smarter Care. Healthier Tomorrow.",
    },
    nav: {
      overview: "Overview",
      inbox: "Inbox",
      leads: "Leads",
      bookings: "Bookings",
      services: "Services",
      departments: "Departments",
      knowledge: "Knowledge",
      faqs: "FAQs",
      analytics: "Analytics",
      settings: "Settings",
      ai: "AI Receptionist",
      whatsapp: "WhatsApp",
      billing: "Billing & Plans",
      branches: "Branches",
      automations: "Automations",
      audit: "Audit Logs",
      groups: {
        patientOperations: "Patient Operations",
        clinicConfiguration: "Clinic Configuration",
        insights: "Insights",
        administration: "Administration",
      },
    },
    auth: {
      signIn: "Sign in",
      welcomeBack: "Welcome back",
      signInSubtitle: "Sign in to your ClinicOS clinic workspace.",
      workEmail: "Work email",
      emailPlaceholder: "name@clinic.com",
      password: "Password",
      passwordPlaceholder: "••••••••••",
      signingIn: "Signing in...",
      createAccount: "Create account",
      dontHaveAccount: "Don't have an account?",
      alreadyHaveAccount: "Already have an account?",
      registerTitle: "Create clinic workspace",
      registerSubtitle: "Get started with ClinicOS in under 2 minutes.",
      fullName: "Full name",
      fullNamePlaceholder: "Dr. Sarah Al-Mansour",
      clinicName: "Clinic / Center name",
      clinicNamePlaceholder: "Al-Safwa Dental Clinic",
      creatingAccount: "Creating workspace...",
      logout: "Log out",
      loginFailed: "Invalid email or password.",
      registerSuccess: "Workspace created successfully! Redirecting...",
      minPasswordLength: "Password must be at least 8 characters.",
      emailAlreadyRegisteredTitle: "Email Already Registered",
      emailAlreadyRegisteredPrompt: "Would you like to sign in to your existing account instead?",
      signInWithThisEmail: "Sign in with this email",
      useDifferentEmail: "Use a different email",
      enterPasswordToContinue: "Your email has been pre-filled. Enter your password to continue.",
      forgotPassword: "Forgot password?",
      forgotPasswordTitle: "Reset your password",
      forgotPasswordSubtitle: "Enter your work email address and we'll send you instructions to regain access.",
      sendResetLink: "Send reset link",
      sendingResetLink: "Sending reset link...",
      resetLinkSentTitle: "Check your email",
      resetLinkSentMessage: "If an account exists with this email, we sent password reset instructions to your inbox.",
      backToSignIn: "Back to sign in",
      resetPasswordTitle: "Set new password",
      resetPasswordSubtitle: "Choose a strong, secure new password for your clinic account.",
      newPassword: "New password",
      newPasswordPlaceholder: "••••••••••",
      confirmPassword: "Confirm new password",
      confirmPasswordPlaceholder: "••••••••••",
      resetPasswordButton: "Update password",
      resettingPassword: "Updating password...",
      passwordResetSuccess: "Password reset successfully! You can now sign in with your new credentials.",
      passwordsDoNotMatch: "Passwords do not match.",
      invalidOrExpiredResetLink: "This reset link is invalid or has expired.",
      requestNewResetLink: "Request a new link",
    },
    dashboard: {
      goodMorning: "Good morning",
      goodAfternoon: "Good afternoon",
      goodEvening: "Good evening",
      summary: "Here’s what’s happening at",
      todayAppointments: "Today's Appointments",
      upcomingAppointments: "Upcoming Appointments",
      newLeads: "New Leads",
      bookingRequests: "Booking Requests",
      pendingHandoffs: "Pending Handoffs",
      clinicSetup: "Clinic setup",
      activeServices: "Active services",
      bookingEnabled: "Booking-enabled",
      knowledgeItems: "Knowledge items",
      faqs: "FAQs",
      recentActivity: "Recent activity",
      noActivity: "No recent activity yet.",
      leadPipeline: "Lead pipeline",
      pipelineDescription: "Every conversation moves through this pipeline — from first message to a confirmed appointment.",
      responseTimeTarget: "Response-time target: under 10 seconds.",
      pipelineStages: {
        new: "New",
        engaged: "Engaged",
        qualified: "Qualified",
        bookingRequested: "Booking Requested",
        booked: "Booked",
      },
    },
    crm: {
      title: "Patients & CRM",
      subtitle: "Unified patient records, appointment status, and multi-channel engagement tracking.",
      searchPlaceholder: "Search by name or phone...",
      totalPatients: "Total Patients",
      newLeads: "New Leads",
      returning: "Returning",
      withUpcomingApt: "With Upcoming Apt",
      unconverted: "Unconverted Leads",
      filterLabel: "Filter:",
      filters: {
        all: "All Patients",
        new: "New Leads",
        returning: "Returning",
        upcoming: "Upcoming Bookings",
        unconverted: "Unconverted Leads",
      },
      columns: {
        patient: "Patient / Contact",
        status: "Status",
        type: "Type",
        nextAppointment: "Next Appointment",
        history: "History",
        tags: "Tags",
        lastActive: "Last Active",
        actions: "Actions",
      },
      noMatching: "No matching patients",
      noMatchingBody: "No patient records match your query. Try searching by a different name or phone number.",
      noPatients: "No patients found",
      noPatientsBody: "Patients will appear here once leads or appointments are registered via WhatsApp or manual booking.",
      view360: "View 360",
      noneScheduled: "None scheduled",
      unknownPatient: "Unknown Patient",
      lead: "Lead",
      typeNew: "New Lead",
      typeReturning: "Returning",
      patient360: {
        title: "Patient 360 Workspace",
        backToPatients: "Back to Patients",
        patientNotFound: "Patient not found",
        patientNotFoundBody: "This patient doesn't exist or belongs to another clinic.",
        overview: "Overview",
        timeline: "Interaction Timeline",
        appointments: "Appointments",
        notes: "Clinical & Staff Notes",
        addNote: "Add Note",
        notePlaceholder: "Write a note about the patient's condition or preferences...",
        scheduleAppointment: "Schedule Appointment",
        totalBookings: "Total Bookings",
        completedBookings: "Completed",
        cancelledBookings: "Cancelled",
        source: "Patient Source",
        tags: "Tags",
        addTag: "Add Tag",
        channel: "Communication Channel",
        firstSeen: "First Seen",
        lastInteraction: "Last Active",
      },
    },
    bookings: {
      title: "Bookings",
      subtitle: "Real appointments for your clinic — created via WhatsApp AI or the dashboard. All data is timezone-aware (Asia/Riyadh).",
      accessRestrictedTitle: "You don’t have access to bookings.",
      accessRestrictedBody: "Ask your clinic owner or admin if you need access to appointment requests.",
      searchPlaceholder: "Search ref, name, phone...",
      allStatuses: "All statuses",
      statuses: {
        requested: "Requested",
        confirmed: "Confirmed",
        completed: "Completed",
        cancelled: "Cancelled",
        noShow: "No Show",
      },
      views: {
        list: "List view",
        day: "Day view",
      },
      newBooking: "New Booking",
      columns: {
        ref: "Ref",
        patient: "Patient",
        service: "Service",
        dateTime: "Date & Time",
        status: "Status",
        actions: "Actions",
      },
      noAppointments: "No appointments found.",
      noAppointmentsForFilters: "No appointments for selected filters.",
      viewDetails: "View",
      modalTitle: "Appointment",
      patient: "Patient",
      service: "Service",
      date: "Date",
      time: "Time",
      status: "Status",
      source: "Source",
      notes: "Notes",
      actions: {
        confirm: "Confirm",
        cancel: "Cancel",
        complete: "Complete",
        noShow: "No Show",
      },
      createModal: {
        title: "New Appointment",
        patientLabel: "Patient",
        selectPatient: "Select a patient...",
        serviceLabel: "Service",
        selectService: "Select a service...",
        dateLabel: "Appointment Date",
        startTime: "Start Time",
        endTime: "End Time",
        notesLabel: "Notes / Reason",
        notesPlaceholder: "Any notes regarding this appointment...",
        submit: "Create Appointment",
        creating: "Creating...",
      },
      notifications: {
        created: "Appointment created successfully.",
        updated: "Appointment status updated.",
        failedUpdate: "Failed to update appointment.",
        failedCreate: "Failed to create appointment.",
      },
    },
    inbox: {
      title: "Unified Inbox",
      subtitle: "Live patient WhatsApp conversations, human handoffs, and AI supervision.",
      searchPlaceholder: "Search conversations...",
      filters: {
        all: "All",
        open: "Open",
        needsStaff: "Needs Staff",
        closed: "Closed",
      },
      badges: {
        humanEmergency: "Emergency",
        humanNeeded: "Human Needed",
      },
      noConversations: "No conversations found.",
      noConversationsBody: "Patient conversations will appear here when they send messages via WhatsApp.",
      selectConversation: "Select a conversation from the left to view the thread.",
      actions: {
        takeover: "Take Over (Pause AI)",
        returnToAI: "Return to AI",
        closeChat: "Close Chat",
      },
      handoffAlert: {
        title: "Staff Handoff Requested",
        description: "Patient requested human assistance or an urgent symptom was detected.",
      },
      inputPlaceholder: "Type a message to the patient (press Enter to send)...",
      send: "Send",
      patientContext: {
        title: "Patient Context",
        phone: "Phone",
        status: "Status",
        appointments: "Appointments",
        leadDetails: "Lead Details",
        viewProfile: "View Full Profile 360",
      },
      messages: {
        failedToSend: "Failed to send message. Please try again.",
        aiResponse: "AI Automated Response",
        staffReply: "Staff Reply",
      },
    },
    services: {
      title: "Services & Pricing",
      subtitle: "Manage the treatments and services available to your patients.",
      accessRestrictedTitle: "You don’t have access to services.",
      accessRestrictedBody: "Ask your clinic owner or admin if you need access to the services catalog.",
      addService: "Add Service",
      searchPlaceholder: "Search services...",
      columns: {
        name: "Service Name",
        department: "Department",
        duration: "Duration",
        price: "Price",
        deposit: "Deposit",
        status: "Status",
        actions: "Actions",
      },
      noServices: "No services found.",
      minutes: "mins",
      sar: "SAR",
      consultationRequired: "Requires Consultation",
      bookingEnabled: "Online Booking Enabled",
      form: {
        newTitle: "New Service",
        editTitle: "Edit Service",
        nameLabel: "Service Name",
        namePlaceholder: "e.g. Dental Cleaning & Scaling",
        deptLabel: "Department",
        selectDept: "Select department...",
        durationLabel: "Duration (minutes)",
        priceLabel: "Price (SAR)",
        priceTypeLabel: "Price Type",
        priceTypes: {
          fixed: "Fixed Price",
          startingAt: "Starting At",
          custom: "Custom Quote",
        },
        depositLabel: "Deposit Amount (SAR)",
        descriptionLabel: "Description",
        descriptionPlaceholder: "Service overview and prerequisites...",
        requiresConsultation: "Requires Initial Consultation",
        bookingEnabled: "Enable Online Booking",
        statusLabel: "Status",
        submitCreate: "Create Service",
        submitUpdate: "Save Changes",
      },
      deleteConfirm: {
        title: "Delete Service",
        body: "Are you sure you want to delete this service? Patients will no longer be able to book it.",
      },
      notices: {
        created: "Service created successfully.",
        updated: "Service updated successfully.",
        deleted: "Service deleted successfully.",
      },
    },
    departments: {
      title: "Departments",
      subtitle: "Organize your services into the departments patients choose from.",
      accessRestrictedTitle: "You don’t have access to departments.",
      accessRestrictedBody: "Ask your clinic owner or admin if you need access to departments.",
      addDepartment: "Add Department",
      searchPlaceholder: "Search departments...",
      columns: {
        name: "Department Name",
        head: "Head / Lead Doctor",
        servicesCount: "Services Count",
        status: "Status",
        actions: "Actions",
      },
      noDepartments: "No departments found.",
      form: {
        newTitle: "New Department",
        editTitle: "Edit Department",
        nameLabel: "Department Name",
        namePlaceholder: "e.g. Orthodontics & Implants",
        headLabel: "Head Doctor / Lead",
        headPlaceholder: "Dr. Khalid Al-Saadoun",
        descriptionLabel: "Description",
        descriptionPlaceholder: "Department scope and details...",
        statusLabel: "Status",
        submitCreate: "Create Department",
        submitUpdate: "Save Changes",
      },
      deleteConfirm: {
        title: "Delete Department",
        body: "Are you sure you want to delete this department?",
      },
      notices: {
        created: "Department created successfully.",
        updated: "Department updated successfully.",
        deleted: "Department deleted successfully.",
      },
    },
    knowledge: {
      title: "Knowledge Base",
      subtitle: "Manage the clinical information ClinicOS uses when responding to patients.",
      accessRestrictedTitle: "You don’t have access to knowledge.",
      accessRestrictedBody: "Ask your clinic owner or admin if you need access to clinic knowledge.",
      addItem: "Add Item",
      searchPlaceholder: "Search knowledge...",
      columns: {
        title: "Title",
        category: "Category",
        department: "Department",
        published: "Published",
        actions: "Actions",
      },
      noItems: "No knowledge items found.",
      form: {
        newTitle: "New Knowledge Item",
        editTitle: "Edit Knowledge Item",
        titleLabel: "Item Title",
        titlePlaceholder: "e.g. Post-Extraction Care Instructions",
        categoryLabel: "Category",
        contentLabel: "Detailed Clinical Content",
        contentPlaceholder: "Accurate instructions to ground the AI receptionist...",
        publishedLabel: "Publish immediately for AI receptionist",
        submitCreate: "Create Item",
        submitUpdate: "Save Changes",
      },
      deleteConfirm: {
        title: "Delete Knowledge Item",
        body: "Are you sure you want to delete this knowledge item?",
      },
      notices: {
        created: "Knowledge item created successfully.",
        updated: "Knowledge item updated successfully.",
        deleted: "Knowledge item deleted successfully.",
      },
    },
    faqs: {
      title: "FAQs",
      subtitle: "The questions every patient asks — answered once, used everywhere.",
      accessRestrictedTitle: "You don’t have access to FAQs.",
      accessRestrictedBody: "Ask your clinic owner or admin if you need access to patient FAQs.",
      addFaq: "Add FAQ",
      searchPlaceholder: "Search FAQs...",
      columns: {
        question: "Question",
        category: "Category",
        department: "Department",
        actions: "Actions",
      },
      noFaqs: "No FAQs found.",
      form: {
        newTitle: "New FAQ",
        editTitle: "Edit FAQ",
        questionLabel: "Question",
        questionPlaceholder: "e.g. Do you accept Bupa or Tawuniya insurance?",
        answerLabel: "Approved Answer",
        answerPlaceholder: "Accurate, clear response for the patient...",
        categoryLabel: "Category",
        deptLabel: "Department",
        submitCreate: "Create FAQ",
        submitUpdate: "Save Changes",
      },
      deleteConfirm: {
        title: "Delete FAQ",
        body: "Are you sure you want to delete this FAQ?",
      },
      notices: {
        created: "FAQ created successfully.",
        updated: "FAQ updated successfully.",
        deleted: "FAQ deleted successfully.",
      },
    },
    whatsapp: {
      title: "WhatsApp Integration",
      subtitle: "Connect and monitor clinic WhatsApp lines for direct patient engagement.",
      accessRestrictedTitle: "You don’t have access to WhatsApp integrations.",
      accessRestrictedBody: "This area is restricted to clinic owners and administrators.",
      notConfiguredTitle: "WhatsApp Integration Not Configured",
      notConfiguredBody: "Set WHATSAPP_PROVIDER=evolution with server API credentials to activate live integration.",
      addInstance: "Connect New WhatsApp Line",
      newInstanceTitle: "Add New WhatsApp Instance",
      instanceNameLabel: "Instance Name",
      instanceNamePlaceholder: "e.g. Main Reception Line",
      qrModalTitle: "Scan WhatsApp QR Code",
      qrInstructions: "Open WhatsApp on your clinic phone > Linked devices > Link a device, then scan the code below:",
      qrConnecting: "Connecting to WhatsApp, please wait...",
      statuses: {
        connected: "Connected",
        connecting: "Connecting",
        disconnected: "Disconnected",
        error: "Error",
        loggedOut: "Logged Out",
        created: "Created",
        notConfigured: "Not Configured",
      },
      actions: {
        connect: "Connect (Scan QR)",
        disconnect: "Disconnect",
        restart: "Restart",
        refresh: "Refresh QR",
        delete: "Delete Instance",
      },
      aiReceptionistToggle: "AI Receptionist Auto-Reply",
      lastSeen: "Last Seen",
      phone: "Phone",
      health: "Health Status",
      healthy: "Healthy",
      degraded: "Degraded",
      noInstances: "No WhatsApp lines configured yet. Click 'Add WhatsApp' to begin.",
      addWhatsApp: "+ Add WhatsApp",
      connectWhatsApp: "Connect WhatsApp",
      channelNameLabel: "Channel name",
      channelNamePlaceholder: "Clinic Main WhatsApp",
      channelNameHelp: "Choose a clear name to identify this WhatsApp channel across branches (e.g. Clinic Main WhatsApp).",
      branchLabel: "Assigned Branch",
      allBranches: "All branches (Clinic-wide)",
      openOnPhone: "Open WhatsApp on your phone.",
      goToLinkedDevices: "Go to: Settings → Linked Devices → Link a device",
      scanBelow: "Then scan the QR code below.",
      qrExpired: "QR code expired",
      refreshQr: "Refresh QR",
      connectedSuccess: "WhatsApp connected successfully",
      done: "Done",
      waitingForConnection: "Waiting for scan and connection...",
      disconnectConfirmTitle: "Disconnect WhatsApp",
      disconnectConfirmPrompt: "Are you sure you want to disconnect WhatsApp?",
      disconnectConfirmDesc: "Synchronization and incoming messages will be paused until this channel is reconnected.",
      reconnect: "Reconnect",
      disconnect: "Disconnect",
      planLimitReached: "You have reached the WhatsApp limit for your current plan.",
      upgradePlan: "Upgrade Plan",
      unauthorizedBranch: "You are not authorized for this branch.",
      deleteConfirmTitle: "Delete WhatsApp Channel",
      deleteConfirmPrompt: "Are you sure you want to permanently delete this number?",
      connectedAt: "Connected at",
      disconnectedAt: "Disconnected at",
    },
    analytics: {
      title: "Analytics",
      subtitle: "Operational metrics for your clinic — real tenant-scoped data without invented numbers.",
      accessRestrictedTitle: "You don’t have access to analytics.",
      accessRestrictedBody: "Analytics is available to clinic owners, managers, and analysts.",
      noDataTitle: "No data yet",
      noDataBody: "Analytics will appear as conversations, messages, and appointments are created.",
      ranges: {
        all: "All Time",
        today: "Today",
        sevenDays: "Last 7 Days",
        thirtyDays: "Last 30 Days",
        ninetyDays: "Last 90 Days",
        custom: "Custom Range",
      },
      metrics: {
        conversations: "Conversations",
        open: "Open",
        pendingHandoff: "Pending Handoff",
        closed: "Closed",
        inboundMessages: "Inbound Messages",
        outboundMessages: "Outbound Messages",
        aiResponses: "AI Responses",
        failedOutbound: "Failed Outbound",
        appointments: "Appointments",
        requested: "Requested",
        confirmed: "Confirmed",
        completed: "Completed",
        cancelled: "Cancelled",
        noShow: "No-Show",
      },
      sections: {
        conversationsOverTime: "Conversations over time",
        aiAndHandoff: "AI & Handoff Performance",
        aiHandled: "AI Handled",
        handoffs: "Handoffs",
        handoffReasons: "Handoff Reasons",
        noHandoffs: "No handoffs in this period.",
        revenueAndPipeline: "Revenue & Pipeline",
        realizedFixed: "Realized (Fixed)",
        realizedEst: "Realized (Est.)",
        pipelineFixed: "Pipeline (Fixed)",
        pipelineEst: "Pipeline (Est.)",
        leadSources: "Lead Sources",
        totalLeads: "Total Leads",
        topServices: "Top Services",
        noServicesBooked: "No services booked in this period.",
        whatsapp: "WhatsApp Channels",
        connected: "Connected",
        disconnected: "Disconnected",
        totalInstances: "Total Instances",
        responseTimeTarget: "Response time target",
        targetDescription: "ClinicOS is built to respond to patient messages in under ten seconds — the metric that decides whether a lead is won or lost.",
        range: "Range",
      },
    },
    ai: {
      title: "AI Receptionist Playground",
      subtitle: "Internal testing surface for the receptionist engine — intent, retrieval, grounding, safety, and handoff on every message.",
      accessRestrictedTitle: "You don’t have access to the AI playground.",
      accessRestrictedBody: "The AI Receptionist playground is available to clinic owners and administrators.",
      environmentNotice: "Development environment — all responses are deterministic simulations grounded in this organization’s data.",
      provider: "AI Engine",
      status: "Connection Status",
      promptPlayground: "Patient Message Simulator",
      testPatientMessage: "Type a test message as a patient...",
      simulateReceptionist: "Simulate AI Response",
      simulating: "Analyzing intent and generating response...",
      response: "Receptionist Response",
      detectedIntent: "Detected Intent",
      groundedSources: "Grounded Clinical Sources",
      handoffRequired: "Handoff Required?",
      safetyChecks: "Clinical Safety Verifications",
    },
    settings: {
      title: "Settings",
      subtitle: "Clinic profile, operational hours, booking rules, team, and integrations.",
      accessRestrictedTitle: "You don’t have access to settings.",
      accessRestrictedBody: "Ask your clinic owner or admin if you need access to workspace settings.",
      clinicProfile: "Clinic Profile",
      clinicName: "Clinic Name",
      plan: "Current Plan",
      planSuffix: "plan",
      profileNote: "Profile settings and clinic branding are managed here.",
      workingHours: {
        title: "Working Hours",
        subtitle: "Define operating hours for each day of the week to calculate booking availability.",
        days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        open: "Open",
        close: "Close",
        closed: "Closed",
        save: "Save Working Hours",
        saving: "Saving...",
        success: "Working hours saved successfully.",
        error: "Failed to save working hours.",
      },
      bookingRules: {
        title: "Booking Rules",
        subtitle: "Configure slot duration, buffer times, advance limits, and confirmation rules.",
        leadTime: "Minimum Lead Time (hours)",
        leadTimeHours: "hours before appointment",
        slotDuration: "Default Slot Duration (minutes)",
        slotDurationMinutes: "minutes",
        bufferTime: "Buffer Between Slots (minutes)",
        bufferMinutes: "minutes",
        maxAdvance: "Max Advance Booking (days)",
        maxAdvanceDays: "days in future",
        cancellationCutoff: "Cancellation Cutoff (hours)",
        cancellationCutoffHours: "hours before appointment",
        autoConfirm: "Auto-confirm bookings when requested slot is available",
        save: "Save Booking Rules",
        saving: "Saving...",
        success: "Booking rules saved successfully.",
        error: "Failed to save booking rules.",
      },
      team: {
        title: "Team Members",
        columns: {
          name: "Name",
          role: "Role",
          email: "Email",
        },
        noMembers: "No team members yet.",
        noMembersBody: "Invite receptionists and medical staff to collaborate.",
        restrictedTitle: "Team management is restricted.",
        restrictedBody: "Only owners and managers can view and manage the team.",
        invitationsNote: "Staff invitation workflows are available for administrative staff.",
      },
      cards: {
        integrationsTitle: "WhatsApp Integration",
        billingTitle: "Subscription & Plans",
        billingDesc: "Manage your subscription tier, track real-time resource quotas, and review live metering.",
        billingButton: "Manage Subscription →",
        branchesTitle: "Clinic Branches & Locations",
        branchesDesc: "Configure physical clinics, assign branch staff, manage schedules, and set up lines.",
        branchesButton: "Manage Branches →",
        auditTitle: "Enterprise Security & Audit",
        auditDesc: "View immutable, tenant-isolated audit logs of administrative and clinical actions.",
        auditButton: "View Audit Logs →",
        automationsTitle: "Automations & Notifications",
        automationsDesc: "Configure event-driven workflows, patient notifications, quiet hours, and alerts.",
        automationsButton: "Manage Automations →",
      },
    },
    billing: {
      title: "Subscription Management",
      subtitle: "Manage plan entitlements, message quotas, branch limits, and seats.",
      accessRestrictedTitle: "Access Restricted",
      accessRestrictedBody: "You do not have permission to view billing and subscription management.",
      backToSettings: "Back to Settings",
      activePlan: "Active Plan",
      tierStarter: "Starter Plan",
      tierPro: "Professional Clinic",
      tierEnterprise: "Enterprise Health Center",
      currentPeriod: "Current Billing Period",
      renewsOn: "Renews on",
      usageAndQuotas: "Plan Quotas & Metered Usage",
      messagesQuota: "Included Messages",
      branchesQuota: "Configured Branches",
      seatsQuota: "Team Seats",
      unlimited: "Unlimited",
      used: "used",
      upgradeButton: "Upgrade Plan",
      manageSubscription: "Manage Billing & Payment",
      statuses: {
        active: "Active",
        trialing: "Trial",
        pastDue: "Past Due",
        expired: "Expired",
        suspended: "Suspended",
      },
    },
    branches: {
      title: "Clinic Branches & Locations",
      subtitle: "Manage multi-clinic locations, physical sites, staff assignments, and localized schedules.",
      accessRestrictedTitle: "Access Restricted",
      accessRestrictedBody: "You do not have permission to view branch management.",
      allBranches: "All Branches",
      filterByBranch: "Filter by branch location",
      addBranch: "Add Branch",
      quotaBanner: "Active Plan:",
      quotaReached: "Plan limit reached.",
      upgradeToMore: "Upgrade to add more clinic locations.",
      configured: "branches configured",
      membersCount: "Staff Members",
      mainBranch: "Main Branch",
      columns: {
        name: "Branch Name",
        code: "Code",
        city: "City / Location",
        members: "Staff",
        status: "Status",
        actions: "Actions",
      },
      modal: {
        newTitle: "Add New Clinic Branch",
        nameLabel: "Branch Name",
        namePlaceholder: "e.g. Al-Olaya Medical Branch",
        codeLabel: "Branch Code",
        codePlaceholder: "OLAYA",
        cityLabel: "City / Area",
        cityPlaceholder: "Riyadh",
        submit: "Create Branch",
      },
    },
    automations: {
      title: "Automations & Notification Rules",
      subtitle: "Configure real-time event triggers, message reminders, quiet hours, and staff alerts.",
      accessRestrictedTitle: "Access Restricted",
      accessRestrictedBody: "You do not have permission to view automations & notifications.",
      quotaBanner: "Active Automation Rules:",
      addRule: "New Rule",
      rulesList: "Configured Rules",
      noRules: "No automation rules yet.",
      noRulesBody: "Create automatic workflows such as appointment reminders 24h prior to the visit.",
      activeRules: "Active Rules",
      trigger: "Trigger Event",
      action: "Action",
      triggers: {
        leadCreated: "When a new lead is registered",
        appointmentRequested: "When an appointment is requested",
        appointmentConfirmed: "When an appointment is confirmed",
        appointmentCancelled: "When an appointment is cancelled",
        handoffRequested: "When a staff handoff is requested",
      },
      actionsList: {
        sendWhatsappMessage: "Send WhatsApp message to patient",
        notifyStaff: "Notify staff via internal notification",
        escalateEmergency: "Escalate immediately as clinical emergency",
      },
      statusActive: "Active",
      statusInactive: "Disabled",
      quietHoursNotice: "Quiet Hours: Automatically enabled to prevent message delivery during patient sleeping hours.",
    },
    audit: {
      title: "System Audit Trail",
      subtitle: "Immutable, tenant-isolated audit log of administrative, clinical, and security actions.",
      accessRestrictedTitle: "You don’t have access to audit logs.",
      accessRestrictedBody: "Audit logs contain sensitive operational tracking and are restricted to clinic owners and administrators.",
      filterAction: "Filter by action",
      filterEntity: "Filter by entity",
      filterDateFrom: "From date",
      filterDateTo: "To date",
      allActions: "All Actions",
      allEntities: "All Entities",
      exportLogs: "Export Audit Logs (CSV)",
      columns: {
        action: "Action",
        user: "User",
        entity: "Entity",
        timestamp: "Timestamp",
        details: "Details",
      },
      noLogs: "No audit logs found for the selected filters.",
      pagination: {
        previous: "Previous",
        next: "Next",
        page: "Page",
      },
    },
    notifications: {
      title: "Notifications",
      unread: "unread",
      markAllRead: "Mark all read",
      loading: "Loading notifications...",
      noNotifications: "No notifications yet.",
    },
    marketing: {
      nav: {
        home: "Home",
        product: "Product",
        solutions: "Solutions",
        howItWorks: "How it works",
        pricing: "Pricing",
        features: "Features",
        demo: "Demo",
        security: "Security",
        contact: "Contact",
        signIn: "Sign In",
        getStarted: "Get Started",
        language: "Language",
      },
      hero: {
        eyebrow: "AI Patient Communication",
        title: "Your clinic never misses a patient conversation.",
        subtitle: "ClinicOS handles patient conversations across WhatsApp, answers common questions, qualifies inquiries, and helps turn conversations into appointments — 24/7.",
        bookDemo: "Book a Demo",
        seeHowItWorks: "See how it works",
        regionBadge: "Built for modern clinics in Saudi Arabia and the GCC.",
      },
      trust: {
        roleBasedAccess: "Role-based access",
        secureDataHandling: "Secure data handling",
        humanOversight: "Human oversight",
        controlledIntegrations: "Controlled integrations",
        auditReady: "Audit-ready workflows",
      },
      problem: {
        eyebrow: "The Problem",
        title: "Every unanswered message is a missed opportunity.",
        subtitle: "Your patients are already messaging you. Most clinics lose them in the gap between the question and the reply.",
        cards: [
          {
            title: "Slow responses",
            body: "Staff get busy. Patients wait. Momentum dies within minutes.",
          },
          {
            title: "Repetitive questions",
            body: "Services, prices, hours, branches — the same questions, again and again.",
          },
          {
            title: "Missed appointments",
            body: "By the time someone replies, the patient has already messaged another clinic.",
          },
        ],
        flow: [
          "Instagram Ad",
          "WhatsApp",
          "“How much is Invisalign?”",
          "Waiting…",
          "Lost Lead",
        ],
        closing: "ClinicOS responds while your team focuses on patients.",
      },
      solution: {
        eyebrow: "The Solution",
        title: "One intelligent layer between your clinic and every patient conversation.",
        subtitle: "Message → Understand → Respond → Qualify → Book → Handoff.",
        workflowSteps: [
          "Message",
          "Understand",
          "Respond",
          "Qualify",
          "Book",
          "Handoff",
        ],
        humanAiEyebrow: "Human + AI",
        humanAiTitle: "AI handles the routine. Your team handles what matters.",
        humanAiSubtitle: "ClinicOS is not here to replace your reception team — it is here to remove the repetitive work that slows them down.",
        aiTitle: "AI",
        teamTitle: "Team",
        aiTasks: [
          "FAQs",
          "Services",
          "Branches",
          "Availability",
          "Lead qualification",
          "Follow-ups",
        ],
        teamTasks: [
          "Complex cases",
          "Special requests",
          "Clinical questions",
          "High-value patients",
        ],
      },
      productShowcase: {
        eyebrow: "Product Demo",
        title: "Watch a conversation become an appointment.",
        subtitle: "No forms. No waiting. ClinicOS understands the request, qualifies the patient, and moves the conversation toward booking — instantly, in Arabic or English.",
        points: [
          "Instant replies around the clock",
          "Structured lead qualification",
          "Service and branch routing",
          "Human handoff when needed",
        ],
      },
      featureCards: {
        eyebrow: "Features",
        title: "Everything a modern front desk needs. Nothing it doesn’t.",
        subtitle: "ClinicOS focuses on the work that actually fills your schedule.",
        cards: [
          {
            title: "Respond instantly",
            body: "Answer routine patient questions around the clock.",
          },
          {
            title: "Qualify every conversation",
            body: "Understand what the patient needs before your team steps in.",
          },
          {
            title: "Convert conversations",
            body: "Guide patients toward the right service and booking flow.",
          },
          {
            title: "Human when needed",
            body: "Seamlessly hand complex conversations to your team.",
          },
        ],
      },
      dashboardPreview: {
        eyebrow: "Business Outcomes",
        title: "Your clinic’s communication, measurable at a glance.",
        subtitle: "Conversations, qualified leads, booking requests, handoffs — the numbers your team acts on, in one calm overview.",
        goodMorning: "Good morning",
        overview: "Overview",
        live: "Live",
        recentActivity: "Recent activity",
        sampleDataNote: "Illustrative interface with sample data.",
        sideNav: {
          overview: "Overview",
          inbox: "Inbox",
          leads: "Leads",
          bookings: "Bookings",
          analytics: "Analytics",
          settings: "Settings",
        },
        metrics: [
          { label: "Conversations", value: "1,284" },
          { label: "Qualified Leads", value: "436" },
          { label: "Booking Requests", value: "182" },
          { label: "Human Handoffs", value: "74" },
          { label: "Avg Response", value: "<10 sec" },
        ],
        recentRows: [
          { label: "New Lead", status: "Engaged", tone: "neutral" },
          { label: "Booking Requested", status: "Qualified", tone: "success" },
          { label: "Human Handoff", status: "With staff", tone: "navy" },
          { label: "Appointment Confirmed", status: "Booked", tone: "success" },
        ],
      },
      howItWorks: {
        eyebrow: "How It Works",
        title: "From first message to booked visit — in three steps.",
        steps: [
          {
            num: "01",
            title: "Capture",
            body: "Receives messages from your communication channels.",
          },
          {
            num: "02",
            title: "Qualify",
            body: "Understands what the patient needs and gathers the important details.",
          },
          {
            num: "03",
            title: "Convert",
            body: "Routes the conversation to a booking or the right staff member.",
          },
        ],
        storyChain: ["MESSAGE", "UNDERSTAND", "QUALIFY", "BOOK"],
      },
      useCases: {
        eyebrow: "Solutions",
        title: "Built for the clinics that never stop messaging.",
        subtitle: "One platform, shaped around how clinics actually communicate.",
        cases: [
          {
            title: "Dental Clinics",
            body: "Turn WhatsApp conversations into qualified dental appointments.",
          },
          {
            title: "Medical Centers",
            body: "Route patients to the right service, department or branch.",
          },
          {
            title: "Multi-Branch Clinics",
            body: "Give every patient a clear path to the right location.",
          },
        ],
      },
      pricing: {
        eyebrow: "Pricing",
        title: "Simple pricing for serious clinics.",
        subtitle: "Start with a single location. Scale to a multi-branch group when you’re ready.",
        mostPopular: "Most Popular",
        custom: "Custom",
        month: "/ month",
        tiers: [
          {
            name: "Starter",
            desc: "For single clinics",
            price: "799 SAR",
            suffix: "/ month",
            cta: "Book a Demo",
          },
          {
            name: "Pro",
            desc: "For growing clinics",
            price: "1,499 SAR",
            suffix: "/ month",
            cta: "Book a Demo",
            popular: true,
          },
          {
            name: "Enterprise",
            desc: "For multi-location groups",
            price: null,
            suffix: "",
            cta: "Talk to sales",
          },
        ],
        features: {
          humanHandoff: "Human handoff included",
          secureData: "Secure data handling",
          roleBased: "Role-based access",
        },
        disclaimer: "Launch pricing for early partner clinics — proposed rates, not presented as market-standard benchmarks.",
      },
      faqs: {
        eyebrow: "FAQ",
        title: "Questions clinic owners ask first.",
        items: [
          {
            q: "Does Clinic OS replace our reception team?",
            a: "No. Clinic OS handles the routine — FAQs, services, working hours, branches — and hands complex or sensitive conversations to your team with full context. AI handles the routine. Your team handles what matters.",
          },
          {
            q: "Which channel does it run on?",
            a: "Clinic OS is WhatsApp-first. Patients talk to it in the app they already use — no new software for them to install.",
          },
          {
            q: "Does it support Arabic conversations?",
            a: "Yes. Clinic OS is designed for natural Arabic conversations, and handles Arabic and English side by side.",
          },
          {
            q: "We operate several branches. Is that supported?",
            a: "Yes. Patients are routed to the right branch based on service, location and availability — built for multi-branch clinic groups.",
          },
          {
            q: "Can it connect to our existing booking workflow?",
            a: "The architecture is built to connect to your existing booking workflow. We don’t claim any specific integration until it is implemented and verified with you.",
          },
          {
            q: "How do we get started?",
            a: "Book a demo through the contact page. A member of the team usually responds within one business day.",
          },
        ],
      },
      ctaBand: {
        defaultTitle: "Your next patient may already be waiting on WhatsApp.",
        defaultSub: "See Clinic OS respond, qualify, and convert — live in the interactive demo.",
        bookDemo: "Book a Demo",
        seeInAction: "See Clinic OS in Action →",
      },
      footer: {
        description: "AI patient communication for modern clinics.",
        builtFor: "Built for modern healthcare workflows.",
        columns: {
          product: "Product",
          company: "Company",
          legal: "Legal",
        },
        copyright: "ClinicOS™. All rights reserved.",
        tagline: "Smarter Care. Healthier Tomorrow.",
      },
      subpages: {
        pricing: {
          eyebrow: "Pricing",
          title: "Plans that grow with your clinic.",
          sub: "From a single location to a multi-branch group — one platform for every patient conversation.",
          assurances: [
            "Human handoff included",
            "Secure data handling",
            "Role-based access",
          ],
          ctaTitle: "Not sure which plan fits?",
          ctaSub: "Talk to us — we’ll map Clinic OS to your clinic’s workflow in one call.",
          talkToSales: "Talk to sales",
          tryDemo: "Try the demo →",
        },
        howItWorks: {
          eyebrow: "How It Works",
          title: "From hello to appointment, step by step.",
          sub: "One continuous flow — no forms to chase, no messages left waiting.",
          steps: [
            {
              num: "01",
              title: "A patient sends a message.",
              body: "From an ad, a social profile or your website — it lands in WhatsApp.",
            },
            {
              num: "02",
              title: "Clinic OS responds instantly.",
              body: "No waiting, no missed openings. The reply goes out in seconds.",
            },
            {
              num: "03",
              title: "The conversation becomes structured.",
              body: "Service, branch, preferred time and intent are captured as structured lead data.",
            },
            {
              num: "04",
              title: "The patient moves toward booking.",
              body: "Qualified conversations are guided toward an appointment request.",
            },
            {
              num: "05",
              title: "Your team takes over when human attention is needed.",
              body: "Complex cases and clinical questions go straight to your staff — with full context.",
            },
          ],
          closing: [
            "Less waiting.",
            "Less repetitive work.",
            "More booked appointments.",
          ],
          closingPunchline: "That’s the whole point.",
        },
        features: {
          eyebrow: "Features",
          title: "Five systems. One calm layer between your clinic and every conversation.",
          sub: "Not twenty small features — five focused systems that carry real clinic work.",
          systems: [
            {
              title: "AI Communication",
              systemNumber: "System 01",
              points: [
                "WhatsApp conversations",
                "24/7 availability",
                "Natural Arabic conversations",
                "FAQ automation",
              ],
            },
            {
              title: "Lead Conversion",
              systemNumber: "System 02",
              points: [
                "Lead qualification",
                "Intent detection",
                "Service selection",
                "Branch routing",
              ],
            },
            {
              title: "Appointment Operations",
              systemNumber: "System 03",
              points: [
                "Appointment requests",
                "Reminders",
                "Follow-ups",
                "No-show prevention",
              ],
            },
            {
              title: "Team Collaboration",
              systemNumber: "System 04",
              points: [
                "Human handoff",
                "Conversation history",
                "Lead status",
                "Staff notifications",
              ],
            },
            {
              title: "Analytics",
              systemNumber: "System 05",
              points: [
                "Conversations",
                "Qualified leads",
                "Bookings",
                "Response time",
              ],
            },
          ],
          ctaTitle: "See every system working together.",
          ctaSub: "The interactive demo shows qualification, booking and handoff in one conversation.",
        },
        product: {
          eyebrow: "Product",
          title: "The AI receptionist built for modern clinics.",
          sub: "One intelligent layer for every patient conversation — from first question to appointment request, with your team always in control.",
          modules: [
            {
              num: "01",
              title: "AI Conversations",
              intro: "The assistant handles the questions your front desk answers every day — instantly, in natural Arabic or English.",
              items: [
                "Clinic services",
                "Prices — when made available by the clinic",
                "Frequently asked questions",
                "Location",
                "Working hours",
                "General inquiries",
              ],
            },
            {
              num: "02",
              title: "Lead Qualification",
              intro: "Beyond question and answer: every conversation becomes structured lead data your team can act on.",
              items: ["Requested service", "Preferred branch", "Suitable time", "Booking intent"],
              statusFlow: ["New", "Engaged", "Qualified", "Booking Requested", "Booked"],
            },
            {
              num: "03",
              title: "Appointment Flow",
              intro: "A guided path from interest to a concrete appointment request — handed to your team for confirmation.",
              flow: ["Patient", "Service", "Branch", "Preferred time", "Appointment request"],
              note: "Requests are routed to your staff — never auto-confirmed.",
            },
            {
              num: "04",
              title: "Human Handoff",
              intro: "AI doesn’t replace your team. Complex and sensitive conversations go to people — with full context.",
              quote: "AI handles the repetitive conversations. Your team handles the conversations that matter.",
              items: ["Requested by the patient", "Low confidence situations", "Sensitive requests"],
            },
            {
              num: "05",
              title: "Analytics",
              intro: "Approved operational metrics only — what your clinic actually acts on.",
              metrics: true,
            },
          ],
        },
        security: {
          eyebrow: "Security",
          title: "Security & Data Protection",
          sub: "An engineering baseline for protecting clinic and patient communication — described precisely, without claims we haven’t earned.",
          baselineNote: "Clinic OS is built for healthcare-grade workflows. We follow precise engineering practices — least privilege, server-side authorization, tenant isolation, encryption in transit, and auditability. We do not present certifications or compliance marks that we have not formally obtained.",
          practices: [
            {
              title: "Data encryption",
              body: "Data is encrypted in transit across every connection.",
            },
            {
              title: "Access controls",
              body: "Role-based access so each staff member sees only what their role allows.",
            },
            {
              title: "Secure infrastructure",
              body: "Hardened infrastructure with controlled, reviewed integrations.",
            },
            {
              title: "Human oversight",
              body: "People stay in the loop. AI escalates — humans decide.",
            },
            {
              title: "Data retention policies",
              body: "Defined retention and deletion practices appropriate to healthcare data.",
            },
          ],
          certificationsTitle: "Formal certifications",
          certificationsBody: "Not claimed here yet. When formal attestations are obtained, they will be listed on this page with verification details.",
          honestyByDefault: "Honesty by default",
          ctaTitle: "Questions about how we protect data?",
          ctaSub: "Ask us directly — we’ll walk your IT team through our architecture.",
          contactUs: "Contact us",
          seeProduct: "See the product →",
        },
        contact: {
          eyebrow: "Contact",
          title: "Let’s make your patient communication smarter.",
          sub: "Tell us about your clinic — we’ll prepare a demo around your workflow.",
          fastResponse: "Fast response",
          fastResponseSub: "Usually responds within one business day.",
          whatHappensNext: "What happens next",
          steps: [
            "We review your clinic’s current WhatsApp workflow.",
            "You get a live demo mapped to your services and branches.",
            "If it fits, we plan a smooth rollout with your team.",
          ],
          privacyNotice: "We collect only what’s needed to prepare your demo. See our",
          privacyLink: "Privacy Policy",
          securityLink: "Security",
          andWord: "and",
          form: {
            nameLabel: "Name",
            namePlaceholder: "Dr. Abdullah Al-Ahmad",
            clinicLabel: "Clinic",
            clinicPlaceholder: "Al-Noor Dental Clinic",
            emailLabel: "Work Email",
            emailPlaceholder: "doctor@clinic.com",
            whatsappLabel: "WhatsApp",
            whatsappPlaceholder: "+966 5X XXX XXXX",
            locationsLabel: "Number of locations",
            locationsPlaceholder: "Select number of locations",
            locationsOptions: ["1 location", "2–3 locations", "4–10 locations", "10+ locations"],
            messageLabel: "Message (optional)",
            messagePlaceholder: "Tell us about your clinic's biggest communication bottlenecks...",
            submit: "Request Demo",
            submitting: "Submitting...",
            errors: {
              name: "Please enter your name.",
              clinic: "Please enter your clinic’s name.",
              email: "Please enter a valid work email.",
            },
            success: {
              title: "Request received.",
              description: "Thank you — our team usually responds within one business day to schedule your demo.",
            },
          },
        },
        demo: {
          eyebrow: "Interactive Demo",
          title: "See Clinic OS in action.",
          sub: "Press start and watch a real conversation flow — the same experience your patients get on WhatsApp.",
          stages: [
            "Patient message",
            "AI response",
            "Service selection",
            "Branch selection",
            "Appointment request",
            "Confirmation",
            "Human handoff",
          ],
          startConversation: "Start conversation",
          replay: "Replay",
          disclaimer: "Simulated demonstration — not connected to a live WhatsApp account.",
          checksTitle: "What Clinic OS did",
          checks: [
            "Identified intent",
            "Answered question",
            "Qualified patient",
            "Guided booking",
            "Ready for staff handoff",
          ],
          summary: "This is the exact flow your patients experience — in Arabic, on WhatsApp, around the clock. Complex conversations leave the flow and go straight to your team.",
          ctaTitle: "Want this on your clinic’s WhatsApp?",
          ctaSub: "Book a demo and we’ll walk you through it live.",
        },
        privacy: {
          eyebrow: "Legal",
          title: "Privacy Policy",
          lastUpdated: "Last updated: August 25, 2026",
          sections: [
            {
              title: "Overview",
              body: "This website presents Clinic OS, an AI patient communication platform for clinics. This policy covers information submitted through this website — primarily the demo request form.",
            },
            {
              title: "What we collect",
              body: "When you request a demo, you may provide: your name, clinic name, work email, WhatsApp number, number of locations, and an optional message. We collect nothing else through this site.",
            },
            {
              title: "How we use it",
              body: "We use this information only to respond to your request, prepare and schedule your demo, and follow up about your inquiry. We do not sell personal data, and we do not send marketing communications without your consent.",
            },
            {
              title: "Retention & deletion",
              body: "We keep inquiry data only as long as needed to handle your request and any follow-up. You may ask us to delete your data at any time through the contact page.",
            },
            {
              title: "Security",
              body: "We apply the same engineering baseline across the product: encrypted connections, access controls, and careful data handling. See the Security page for details.",
            },
            {
              title: "Changes",
              body: "If this policy changes materially, we will update this page and revise the date below.",
            },
          ],
          contactTitle: "Contact",
          contactBody: "For any privacy question or request,",
          contactLink: "contact us",
        },
        terms: {
          eyebrow: "Legal",
          title: "Terms of Service",
          lastUpdated: "Last updated: August 25, 2026",
          sections: [
            {
              title: "About these terms",
              body: "These terms govern your use of this website. They do not replace a service agreement: using Clinic OS as a product is governed by a separate written agreement between your clinic and us.",
            },
            {
              title: "Acceptable use",
              body: "Use this website lawfully and respectfully. Do not attempt to disrupt it, probe it without authorization, or submit false information through its forms.",
            },
            {
              title: "No medical advice",
              body: "Clinic OS is a communication and operations tool. It does not provide medical advice, diagnosis, or treatment, and it does not replace clinicians. Content shown in demos is illustrative only.",
            },
            {
              title: "Demo content",
              body: "Conversations, dashboards, and figures shown on this website are simulated demonstrations with sample data — not live clinical systems and not performance guarantees.",
            },
            {
              title: "Pricing",
              body: "Prices displayed are proposed launch pricing and may change. Final pricing is confirmed in your service agreement before any commitment.",
            },
            {
              title: "Intellectual property",
              body: "The Clinic OS name, interface, and website content belong to Clinic OS. You may not copy or reuse them without permission.",
            },
            {
              title: "Changes",
              body: "We may update these terms as the product evolves. Material changes will be reflected on this page with a revised date.",
            },
          ],
          contactTitle: "Contact",
          contactBody: "Questions about these terms?",
          contactLink: "Contact us",
        },
      },
      whatsapp: {
        online: "online",
        typeMessage: "Type a message",
      },
    },
  },
};
