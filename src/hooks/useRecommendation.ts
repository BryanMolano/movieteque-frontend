import { useQuery } from "@tanstack/react-query";
import { movietequeApi } from "../api/MovietequeApi";
import type { RecommendationComplete } from "../interfaces/RecommendationComplete";

export const useRecommendation= (id: string | undefined) => {
  return useQuery({
    queryKey: ['recommendation', id],
    queryFn: async () => {
      const { data } = await movietequeApi.get<RecommendationComplete>(`/recommendation/${id}/complete`);
      // La API anterior solo dice el miembro, que falta si ya salió. Sobra cuando esté publicada la que manda también a la persona
      const interactions = data.interactions.flatMap((interaction) => {
        const user = interaction.user ?? interaction.member?.user;
        return user ? [{ ...interaction, user }] : [];
      });
      return { ...data, interactions };
    },
    enabled: !!id,
  });
};
