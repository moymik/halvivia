export type SteamGameSearchHit = {
  steamAppId: number;
  name: string;
  releaseYear: number | null;
  headerImage: string | null;
  shortDescription: string | null;
};

export type SteamGameSearchPreview = Pick<
  SteamGameSearchHit,
  'steamAppId' | 'headerImage' | 'shortDescription'
>;
