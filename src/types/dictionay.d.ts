declare global {
  interface ServiceItem {
    name: string;
    price: string;
    /** Aclaración sobre el precio. Vacía si no hace falta. */
    note: string;
    description: string;
    features: string[];
    demoLabel: string;
  }

  interface Dictionary {
    header: {
      about: string;
      projects: string;
      resume: string;
      contact: string;
      menu: string;
      close: string;
      soundOn: string;
      soundOff: string;
      skip: string;
    };
    hero: {
      name: string;
      role: string;
      intro: string;
      projects: string;
      resume: string;
      /** El PDF en el idioma de la página. */
      resumeFile: string;
      contact: string;
      scroll: string;
      soundOn: string;
      soundOff: string;
    };
    reserva5: {
      title: string;
      summary: string;
      role: string;
      stack: string;
      open: string;
      code: string;
      imageAlt: string;
    };
    ruralData: {
      title: string;
      status: string;
      summary: string;
      role: string;
      stack: string;
      imageAlt: string;
    };
    store: {
      title: string;
      summary: string;
      stack: string;
      open: string;
      imageAlt: string;
    };
    turnafy: {
      title: string;
      summary: string;
      role: string;
      stack: string;
      open: string;
      demo: string;
      imageAlt: string;
    };
    about: {
      title: string;
      description: string;
      email: string;
      stack: string;
      /** Rodean el enlace a TCG Market. */
      workIntro: string;
      work: string;
      github: string;
    };
    projects: {
      title: string;
      viewAll: string;
      allTitle: string;
      others: string;
      open: string;
      code: string;
      backHome: string;
      items: {
        elpreciado: {
          title: string;
          summary: string;
        };
        portfolio: {
          title: string;
          summary: string;
        };
        weather: {
          title: string;
          summary: string;
        };
        website: {
          title: string;
          summary: string;
        };
        kinesiologyLanding: {
          title: string;
          summary: string;
        };
        gymLanding: {
          title: string;
          summary: string;
        };
        tradeUPclone: {
          title: string;
          summary: string;
        };
      };
    };
    services: {
      title: string;
      subtitle: string;
      cta: string;
      whatsappMessage: string;
      items: {
        businessLanding: ServiceItem;
        corporateWebsite: ServiceItem;
        adminStore: ServiceItem;
        barbershopApp: ServiceItem;
      };
    };
    contact: {
      title: string;
      description: string;
      email: string;
      services: string;
    };
    footer: {
      copyright: string;
      backToTop: string;
    };
  }
}

export {};
