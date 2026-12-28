// One catalogue for the static price list and the guided quote.
(function () {
  const groups = {
    smart: {
      label: "Domotica e smart home", icon: "house", body: "Home Assistant, luci e automazioni",
      example: "Es. Home Assistant su Raspberry Pi, 12 luci Zigbee",
      items: {
        "home-assistant": ["Configurazione Home Assistant", 79],
        dashboard: ["Dashboard personalizzata", 99],
        automazioni: ["Creazione di automazioni", 39],
        dispositivi: ["Integrazione di dispositivi smart", 29],
        assistenti: ["Apple Home, Alexa o Google Home", 39],
        zigbee: ["Configurazione Zigbee o Matter", 49],
        integrazione: ["Fotovoltaico e consumi in Home Assistant", 69],
      },
    },
    internet: {
      label: "Wi-Fi e reti", icon: "wifi", body: "Router, UniFi, VPN e connessione",
      example: "Es. router TIM e due access point UniFi",
      items: {
        wifi: ["Ottimizzazione Wi-Fi", 39],
        router: ["Configurazione router", 39],
        unifi: ["Configurazione UniFi", 69],
        vpn: ["Configurazione VPN", 49],
        gaming: ["Ottimizzazione della rete per il gaming", 39],
        nas: ["Configurazione NAS e backup", 69],
        connessione: ["Diagnosi della connessione", 29],
      },
    },
    video: {
      label: "Videosorveglianza e accessi", icon: "shield-check", body: "App, registratori e videocitofoni",
      example: "Es. registratore Hikvision e 4 telecamere",
      items: {
        telecamere: ["App per le telecamere", 29],
        nvr: ["Configurazione del registratore NVR", 59],
        notifiche: ["Notifiche intelligenti", 39],
        videocitofono: ["Configurazione videocitofono smart", 39],
        accesso: ["Accesso remoto sicuro", 49],
      },
    },
    energia: {
      label: "Energia e mobilità", icon: "sun", body: "Fotovoltaico, consumi e wallbox",
      example: "Es. wallbox ABB e app su Android",
      items: {
        solare: ["App di monitoraggio del fotovoltaico", 39],
        consumi: ["Analisi dei consumi energetici", 49],
        wallbox: ["Configurazione app wallbox", 39],
        ricarica: ["Programmazione degli orari di ricarica", 29],
        consulenza: ["Consulenza per scegliere il fotovoltaico", 69],
        preventivo: ["Analisi di un preventivo ricevuto", 49],
      },
    },
    tecnologia: {
      label: "TV, audio e informatica", icon: "sliders-horizontal", body: "Streaming, computer e consigli per gli acquisti",
      example: "Es. Smart TV Sony e Apple TV 4K",
      items: {
        streaming: ["Smart TV e streaming", 29],
        apple: ["Apple TV e HomePod", 39],
        audio: ["Audio multiroom", 49],
        acquisto: ["Consulenza per un acquisto", 29],
        computer: ["Assistenza informatica", 29],
      },
    },
    altro: {
      label: "Altro o non saprei", icon: "messages-square", body: "Descrivi il problema e lo valutiamo insieme",
      example: "Indica il dispositivo o il sistema, se lo conosci",
      items: { altro: ["Richiesta personalizzata", null] },
    },
  };
  if (typeof module !== "undefined") module.exports = groups;
  else window.EletwaveRemote = groups;
})();
