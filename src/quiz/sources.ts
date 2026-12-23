export enum Publisher {
  FAO = "FAO",
  FIFA = "FIFA",
  GSMA = "GSMA",
  IOC = "IOC",
  ITU = "ITU",
  OIF = "OIF",
  PewResearch = "Pew Research",
  Spotify = "Spotify",
  UN = "UN",
  UNESCO = "UNESCO",
  UNICEF = "UNICEF",
  WHO = "WHO",
  WhatsApp = "WhatsApp",
  WorldBank = "World Bank",
}

export type Source = Readonly<{
  publisher: Publisher;
  url: `https://${string}`;
}>;

export const sources = {
  worldPopulation: {
    publisher: Publisher.UN,
    url: "https://population.un.org/dataportal/data/indicators/49/locations/900/start/2026/end/2026/table",
  },
  internetUse: {
    publisher: Publisher.ITU,
    url: "https://www.itu.int/en/mediacentre/Pages/PR-2024-11-27-facts-and-figures.aspx",
  },
  mobileSubscriptions: {
    publisher: Publisher.GSMA,
    url: "https://www.gsma.com/solutions-and-impact/connectivity-for-good/mobile-economy/wp-content/uploads/2024/02/260224-The-Mobile-Economy-2024.pdf#page=4",
  },
  spotifyListeners: {
    publisher: Publisher.Spotify,
    url: "https://newsroom.spotify.com/2025-02-04/spotify-reports-fourth-quarter-2024-earnings/",
  },
  whatsAppUsers: {
    publisher: Publisher.WhatsApp,
    url: "https://blog.whatsapp.com/two-billion-users-connecting-the-world-privately",
  },
  mobileInternet: {
    publisher: Publisher.GSMA,
    url: "https://www.gsma.com/somic/wp-content/uploads/2025/09/The-State-of-Mobile-Internet-Connectivity-2025-Overview-Report.pdf#page=10",
  },
  bankAccounts: {
    publisher: Publisher.WorldBank,
    url: "https://www.worldbank.org/en/news/feature/2022/07/21/covid-19-boosted-the-adoption-of-digital-financial-services",
  },
  smartphoneOwnership: {
    publisher: Publisher.GSMA,
    url: "https://www.gsma.com/solutions-and-impact/connectivity-for-good/external-affairs/wp-content/uploads/2022/11/The-State-of-Mobile-Internet-Connectivity-Report-2023.pdf#page=4",
  },
  regions: {
    publisher: Publisher.UN,
    url: "https://desapublications.un.org/file/21005/download#page=7",
  },
  urbanization: {
    publisher: Publisher.UN,
    url: "https://population.un.org/wup/assets/WUP2018-Highlights.pdf#page=11",
  },
  india: {
    publisher: Publisher.UN,
    url: "https://desapublications.un.org/policy-briefs/un-desa-policy-brief-no-153-india-overtakes-china-worlds-most-populous-country",
  },
  worldCup: {
    publisher: Publisher.FIFA,
    url: "https://inside.fifa.com/tournaments/mens/worldcup/2018russia/media-releases/more-than-half-the-world-watched-record-breaking-2018-world-cup",
  },
  frenchSpeakers: {
    publisher: Publisher.OIF,
    url: "https://observatoireancien.francophonie.org/qui-parle-francais-dans-le-monde/",
  },
  education: {
    publisher: Publisher.UNESCO,
    url: "https://www.unesco.org/reports/gem-report/en/2026",
  },
  olympicAudience: {
    publisher: Publisher.IOC,
    url: "https://stillmed.olympics.com/media/Documents/Olympic-Games/Paris-2024/2024-12-IOC-final-report-on-Paris-2024.pdf#page=10",
  },
  physicalActivity: {
    publisher: Publisher.WHO,
    url: "https://www.who.int/news/item/26-06-2024-nearly-1.8-billion-adults-at-risk-of-disease-from-not-doing-enough-physical-activity",
  },
  religion: {
    publisher: Publisher.PewResearch,
    url: "https://www.pewresearch.org/wp-content/uploads/sites/20/2025/06/PR_2025.06.09_global-religious-change_report.pdf#page=61",
  },
  waterAndSanitation: {
    publisher: Publisher.UNICEF,
    url: "https://data.unicef.org/resources/jmp-report-2025/",
  },
  foodSecurity: {
    publisher: Publisher.FAO,
    url: "https://www.fao.org/americas/news/news-detail/sofi-2024/en",
  },
  electricity: {
    publisher: Publisher.WorldBank,
    url: "https://data360.worldbank.org/en/atlas/electricity-access/",
  },
  cooking: {
    publisher: Publisher.WorldBank,
    url: "https://documents1.worldbank.org/curated/en/099062425150569718/pdf/P506480-18d1d759-4f4e-4d39-8964-e920ab287c2a.pdf#page=14",
  },
  youth: {
    publisher: Publisher.UN,
    url: "https://www.un.org/development/desa/youth/wp-content/uploads/sites/21/2019/08/WYP2019_10-Key-Messages_GZ_8AUG19.pdf",
  },
  migration: {
    publisher: Publisher.UN,
    url: "https://www.un.org/development/desa/pd/sites/www.un.org.development.desa.pd/files/undesa_pd_2025_intlmigstock_2024_key_facts_and_figures_advance-unedited.pdf#page=6",
  },
  ageing: {
    publisher: Publisher.WHO,
    url: "https://apps.who.int/gb/ebwha/pdf_files/WHA73/A73_INF2-en.pdf",
  },
  children: {
    publisher: Publisher.UNICEF,
    url: "https://digitallibrary.un.org/record/4068184/files/SOWC-2024-full-report-EN.pdf#page=12",
  },
  olderAdults: {
    publisher: Publisher.UN,
    url: "https://digitallibrary.un.org/record/3989515/files/wpp2022_summary_of_results.pdf?ln=en#page=18",
  },
  nutrition: {
    publisher: Publisher.WHO,
    url: "https://www.who.int/news-room/fact-sheets/detail/malnutrition",
  },
} satisfies Record<string, Source>;
