import { taipeiVillages } from "@/lib/taipei-villages";

export function taipeiArea(district: string, village: string): string | null {
  return taipeiVillages[district]?.includes(village) ? `臺北市${district}${village}` : null;
}

export const demoAreas = {
  songshan: "臺北市松山區莊敬里",
  daan: "臺北市大安區古莊里",
  wenshan: "臺北市文山區景行里",
} as const;
