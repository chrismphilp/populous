import { type Source, sources } from "./sources";

export enum Topic {
  EverydayLife = "Everyday life",
  Geography = "Geography",
  Culture = "Culture",
  Resources = "Resources",
  Demographics = "Demographics",
}

export type Question = Readonly<{
  label: string;
  prompt: string;
  answer: number;
  source: Source;
}>;

type QuestionPool = readonly [Question, ...Question[]];
type QuestionBank = Readonly<Record<Topic, QuestionPool>>;

// Keep the year in the question. Each answer is the estimate in the linked edition.
export const questionBank: QuestionBank = {
  [Topic.EverydayLife]: [
    {
      label: "Internet users",
      prompt: "How many people used the internet in 2024?",
      answer: 5_500_000_000,
      source: sources.internetUse,
    },
    {
      label: "Mobile subscribers",
      prompt: "How many people had a mobile phone subscription in 2023?",
      answer: 5_600_000_000,
      source: sources.mobileSubscriptions,
    },
    {
      label: "Spotify listeners",
      prompt: "How many people used Spotify monthly at the end of 2024?",
      answer: 675_000_000,
      source: sources.spotifyListeners,
    },
    {
      label: "WhatsApp users",
      prompt: "How many users did WhatsApp celebrate reaching in 2020?",
      answer: 2_000_000_000,
      source: sources.whatsAppUsers,
    },
    {
      label: "Mobile internet",
      prompt: "How many people used mobile internet on their own device in 2024?",
      answer: 4_700_000_000,
      source: sources.mobileInternet,
    },
    {
      label: "Unbanked adults",
      prompt: "How many adults had no bank or mobile money account in 2021?",
      answer: 1_400_000_000,
      source: sources.bankAccounts,
    },
    {
      label: "Smartphone owners",
      prompt: "How many people owned a smartphone at the end of 2022?",
      answer: 4_300_000_000,
      source: sources.smartphoneOwnership,
    },
  ],
  [Topic.Geography]: [
    {
      label: "Asia",
      prompt: "How many people lived in Asia in 2023?",
      answer: 4_778_000_000,
      source: sources.regions,
    },
    {
      label: "Rural communities",
      prompt: "How many people lived in rural areas in 2018?",
      answer: 3_400_000_000,
      source: sources.urbanization,
    },
    {
      label: "Africa",
      prompt: "How many people lived in Africa in 2023?",
      answer: 1_481_000_000,
      source: sources.regions,
    },
    {
      label: "Urban areas",
      prompt: "How many people lived in urban areas in 2018?",
      answer: 4_200_000_000,
      source: sources.urbanization,
    },
    {
      label: "Latin America & Caribbean",
      prompt: "How many people lived in Latin America and the Caribbean in 2023?",
      answer: 659_000_000,
      source: sources.regions,
    },
    {
      label: "India",
      prompt: "What population did the UN project for India in April 2023?",
      answer: 1_426_000_000,
      source: sources.india,
    },
    {
      label: "Southeast Asia",
      prompt: "How many people lived in Southeast Asia in 2023?",
      answer: 690_000_000,
      source: sources.regions,
    },
  ],
  [Topic.Culture]: [
    {
      label: "World Cup final",
      prompt: "How many people watched the 2018 FIFA World Cup final live?",
      answer: 1_120_000_000,
      source: sources.worldCup,
    },
    {
      label: "French speakers",
      prompt: "How many people could speak French in 2022?",
      answer: 321_000_000,
      source: sources.frenchSpeakers,
    },
    {
      label: "World Cup viewers",
      prompt: "How many people watched any of the 2018 FIFA World Cup?",
      answer: 3_572_000_000,
      source: sources.worldCup,
    },
    {
      label: "School students",
      prompt: "How many students were enrolled in school in 2024?",
      answer: 1_400_000_000,
      source: sources.education,
    },
    {
      label: "Olympics fans",
      prompt: "How many people followed the Paris 2024 Olympics on TV or online?",
      answer: 5_000_000_000,
      source: sources.olympicAudience,
    },
    {
      label: "Physical activity",
      prompt: "How many adults got less exercise than recommended in 2022?",
      answer: 1_800_000_000,
      source: sources.physicalActivity,
    },
    {
      label: "Religion",
      prompt: "How many people reported no religious affiliation in 2020?",
      answer: 1_900_000_000,
      source: sources.religion,
    },
  ],
  [Topic.Resources]: [
    {
      label: "Drinking water",
      prompt: "How many people lacked safely managed drinking water in 2024?",
      answer: 2_100_000_000,
      source: sources.waterAndSanitation,
    },
    {
      label: "Sanitation",
      prompt: "How many people lacked safely managed sanitation in 2024?",
      answer: 3_400_000_000,
      source: sources.waterAndSanitation,
    },
    {
      label: "Hunger",
      prompt: "How many people faced hunger in 2023?",
      answer: 733_000_000,
      source: sources.foodSecurity,
    },
    {
      label: "Electricity",
      prompt: "How many people lived without electricity in 2023?",
      answer: 666_000_000,
      source: sources.electricity,
    },
    {
      label: "Cooking",
      prompt: "How many people used polluting fuels or stoves to cook in 2023?",
      answer: 2_100_000_000,
      source: sources.cooking,
    },
    {
      label: "Food security",
      prompt: "How many people faced moderate or severe food insecurity in 2023?",
      answer: 2_330_000_000,
      source: sources.foodSecurity,
    },
    {
      label: "Hygiene",
      prompt: "How many people lacked basic hygiene services at home in 2024?",
      answer: 1_700_000_000,
      source: sources.waterAndSanitation,
    },
  ],
  [Topic.Demographics]: [
    {
      label: "Ages 15–24",
      prompt: "How many people were aged 15 to 24 in 2019?",
      answer: 1_200_000_000,
      source: sources.youth,
    },
    {
      label: "International migrants",
      prompt: "How many people lived outside their country of birth in 2024?",
      answer: 304_000_000,
      source: sources.migration,
    },
    {
      label: "Ages 60 and up",
      prompt: "How many people were aged 60 or older in 2019?",
      answer: 1_000_000_000,
      source: sources.ageing,
    },
    {
      label: "Children out of school",
      prompt: "How many children and young people were out of school in 2024?",
      answer: 273_000_000,
      source: sources.education,
    },
    {
      label: "Children",
      prompt: "How many people were under 18 in 2024?",
      answer: 2_300_000_000,
      source: sources.children,
    },
    {
      label: "Ages 65 and up",
      prompt: "How many people were aged 65 or older in 2022?",
      answer: 771_000_000,
      source: sources.olderAdults,
    },
    {
      label: "Adults underweight",
      prompt: "How many adults were underweight in 2022?",
      answer: 390_000_000,
      source: sources.nutrition,
    },
  ],
};
