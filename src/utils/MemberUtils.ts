import type { Member } from '../interfaces/Member';
import type { User } from '../interfaces/User';

/**
 * Cómo se muestra a alguien en un grupo: con el apodo que tiene hoy, o con su nombre de usuario si ya no está.
 * Lo que escribió o recomendó se queda cuando se va. Quien no ha aceptado la invitación todavía no cuenta.
 */
export function personInGroup(user: User, members: Member[]) {
  const member = members.find((m) => m.user.id === user.id && m.role !== 'Invited');
  return { name: member?.nickname || user.username, hasLeft: !member };
}
