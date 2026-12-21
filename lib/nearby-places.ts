export type NearbyPlace = {
  name: string;
  kind: "eat" | "fun";
  summary: string;
  location: string;
  distance: string; // drive time from IndahMorib; estimate until checked on Google Maps
  image?: string; // source page image; check licence before publishing
  verified: boolean; // true = summary and location confirmed by an official or two sources
};

// Sources: visitselangor.com, thestar.com.my, en.wikipedia.org, lonelyplanet.com, uk.trip.com (see the research notes).
export const NEARBY_PLACES: NearbyPlace[] = [
  {
    name: "Golden Sea Restaurant Morib",
    kind: "eat",
    summary: "Covered beachside seafood. Reviewers praise taro pot and stir-fried sweet potato leaves.",
    location: "Kanchong Laut, Banting (one listing says Kampung Endah)",
    distance: "about 7 min drive",
    verified: false,
  },
  {
    name: "Pantai Morib food stalls",
    kind: "eat",
    summary: "Grilled fish, prawns and crab fritters. Reviews are mixed, so choose busy stalls. Named stall: Taman Selera Seaside.",
    location: "Pantai Morib beachfront",
    distance: "beachfront",
    verified: false,
  },
  {
    name: "Tanjung Sepat seafood, Lover's Bridge",
    kind: "eat",
    summary: "Stilt seafood restaurants beside the bridge. Ocen Seafood is the main one. Seafood steamboat and seafood bak kut teh.",
    location: "Tanjung Sepat, Selangor",
    distance: "about 20 min drive",
    image: "https://www.visitselangor.com/wp-content/uploads/tanjung-sepat.jpg",
    verified: false,
  },
  {
    name: "Pantai Morib",
    kind: "fun",
    summary: "3 km beach under casuarina and palm trees, golden sand. 1945 WWII memorial. Busy on weekends.",
    location: "Kuala Langat, near Banting",
    distance: "about 5 min drive",
    image: "https://www.visitselangor.com/wp-content/uploads/pantai-morib.jpg",
    verified: true,
  },
  {
    name: "Bukit Jugra",
    kind: "fun",
    summary: "Easy hike of 1 to 1.5 hours to the 1976 lighthouse. Tandem paragliding from the lighthouse base.",
    location: "Banting. Trail starts near Masjid Al-Muttaqin, Kampung Permatang Pasir",
    distance: "about 20 min drive",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Jugra_Hill_3.jpg/960px-Jugra_Hill_3.jpg",
    verified: true,
  },
  {
    name: "Muzium Insitu Jugra",
    kind: "fun",
    summary: "Restored 1875 police station (1876 in one source). Free entry, open daily from 10am.",
    location: "Foot of Bukit Jugra, Kuala Langat",
    distance: "about 20 to 25 min drive",
    image: "https://www.visitselangor.com/wp-content/uploads/muzium-insitu-jugra.jpg",
    verified: true,
  },
  {
    name: "Istana Bandar Jugra and royal mausoleum",
    kind: "fun",
    summary: "Palace built in the early 1900s, gazetted a historical monument in 1980. Royal mausoleum beside it.",
    location: "Jugra, Kuala Langat",
    distance: "about 20 to 25 min drive",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Istana_Bandar_1.jpg/250px-Istana_Bandar_1.jpg",
    verified: true,
  },
  {
    name: "Kuan Wellness Eco Park",
    kind: "fun",
    summary: "Bird's nest-themed eco park with a swiftlet house and fruit farms. Opening days differ by source, so confirm before visiting.",
    location: "Lot 408, Jalan Tanjung Layang, Tanjung Sepat, about 75 min from KL",
    distance: "about 25 to 30 min drive",
    verified: false,
  },
  {
    name: "Mah Meri Cultural Village, Pulau Carey",
    kind: "fun",
    summary: "Orang Asli village with woodcarving and ritual masks. Entry fee differs by source (RM5 or RM20). Call ahead.",
    location: "Kampung Manikavasagam, Pulau Carey",
    distance: "about 35 to 40 min drive",
    image: "https://www.visitselangor.com/wp-content/uploads/mah-meri-cultural-village.jpg",
    verified: true,
  },
];
