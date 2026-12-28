// Topics for the quote. Keep item IDs so existing direct links still work.
(function () {
  const groups = {
    smart: {
      label: "Home Assistant e domotica", icon: "house", body: "Luci, sensori e automazioni",
      example: "Vorrei controllare le luci Zigbee e le tapparelle da un solo pannello in Home Assistant.",
      items: {
        "home-assistant": "Configurazione Home Assistant",
        dashboard: "Dashboard personalizzata",
        automazioni: "Creazione di automazioni",
        dispositivi: "Integrazione di dispositivi smart",
        assistenti: "Apple Home, Alexa o Google Home",
        zigbee: "Configurazione Zigbee o Matter",
        integrazione: "Fotovoltaico e consumi in Home Assistant",
      },
    },
    internet: {
      label: "Wi-Fi e reti", icon: "wifi", body: "Router, UniFi, VPN e backup",
      example: "Il Wi-Fi si interrompe durante le videochiamate. Ho un router TIM e due access point UniFi.",
      items: {
        wifi: "Ottimizzazione Wi-Fi",
        router: "Configurazione router",
        unifi: "Configurazione UniFi",
        vpn: "Configurazione VPN",
        gaming: "Ottimizzazione della rete per il gaming",
        nas: "Configurazione NAS e backup",
        connessione: "Diagnosi della connessione",
      },
    },
    video: {
      label: "Telecamere e videocitofoni", icon: "shield-check", body: "App, notifiche e registrazioni",
      example: "Ho cambiato telefono e non ricevo più le notifiche delle telecamere.",
      items: {
        telecamere: "App per le telecamere",
        nvr: "Configurazione del registratore NVR",
        notifiche: "Notifiche intelligenti",
        videocitofono: "Configurazione videocitofono smart",
        accesso: "Accesso remoto sicuro",
      },
    },
    energia: {
      label: "Fotovoltaico e wallbox", icon: "sun", body: "Consumi, ricarica e consulenza",
      example: "Vorrei programmare la ricarica notturna della mia wallbox dall’app.",
      items: {
        solare: "App di monitoraggio del fotovoltaico",
        consumi: "Analisi dei consumi energetici",
        wallbox: "Configurazione app wallbox",
        ricarica: "Programmazione degli orari di ricarica",
        consulenza: "Consulenza per scegliere il fotovoltaico",
        preventivo: "Analisi di un preventivo ricevuto",
      },
    },
    tecnologia: {
      label: "TV, audio e computer", icon: "sliders-horizontal", body: "Streaming, altoparlanti e acquisti",
      example: "L’audio dei miei HomePod arriva in ritardo quando guardo un film su Apple TV.",
      items: {
        streaming: "Smart TV e streaming",
        apple: "Apple TV e HomePod",
        audio: "Audio multiroom",
        acquisto: "Consulenza per un acquisto",
        computer: "Assistenza informatica",
      },
    },
    altro: {
      label: "Altro o non saprei", icon: "messages-square", body: "Spiegaci a parole tue cosa ti serve",
      example: "Un dispositivo non si collega più all’app da quando ho cambiato router.",
      items: { altro: "Richiesta personalizzata" },
    },
  };
  const catalogue = { groups, startingPrice: "da 20 €" };
  if (typeof module !== "undefined") module.exports = catalogue;
  else window.EletwaveRemote = catalogue;
})();
