import type { Member } from "./Member";
import type { Recommendation } from "./Recommendation";
import type { User } from "./User";

export type InteractionState = 'UNSEEN' | 'SEEN' | 'SKIPPED';
export type InteractionType = 'PRIVATE' | 'PUBLIC';

export interface Interaction {
  id: string;
  response: string | null;
  rating: number | null;
  /** Quién la escribió, siga o no en el grupo. */
  user: User;
  /** Vacío si ya salió del grupo. */
  member: Member | null;
  recommendation: Recommendation;
  updatedAt: string;
  createdAt: string;
  state: InteractionState;
  type: InteractionType;
  number: number | null;
}
