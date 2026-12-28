// One catalogue for the static service list and the guided quote.
(function () {
  const groups = {
    smart: {
      label: "Domotica e smart home", icon: "house", body: "Home Assistant, luci e automazioni",
      example: "Es. Home Assistant su Raspberry Pi, 12 luci Zigbee",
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
      label: "Wi-Fi e reti", icon: "wifi", body: "Router, UniFi, VPN e connessione",
      example: "Es. router TIM e due access point UniFi",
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
      label: "Videosorveglianza e accessi", icon: "shield-check", body: "App, registratori e videocitofoni",
      example: "Es. registratore Hikvision e 4 telecamere",
      items: {
        telecamere: "App per le telecamere",
        nvr: "Configurazione del registratore NVR",
        notifiche: "Notifiche intelligenti",
        videocitofono: "Configurazione videocitofono smart",
        accesso: "Accesso remoto sicuro",
      },
    },
    energia: {
      label: "Energia e mobilità", icon: "sun", body: "Fotovoltaico, consumi e wallbox",
      example: "Es. wallbox ABB e app su Android",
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
      label: "TV, audio e informatica", icon: "sliders-horizontal", body: "Streaming, computer e consigli per gli acquisti",
      example: "Es. Smart TV Sony e Apple TV 4K",
      items: {
        streaming: "Smart TV e streaming",
        apple: "Apple TV e HomePod",
        audio: "Audio multiroom",
        acquisto: "Consulenza per un acquisto",
        computer: "Assistenza informatica",
      },
    },
    altro: {
      label: "Altro o non saprei", icon: "messages-square", body: "Descrivi il problema e lo valutiamo insieme",
      example: "Indica il dispositivo o il sistema, se lo conosci",
      items: { altro: "Richiesta personalizzata" },
    },
  };
  const catalogue = { groups, startingPrice: "da 20 €" };
  if (typeof module !== "undefined") module.exports = catalogue;
  else window.EletwaveRemote = catalogue;
})();
