import { Prisma } from 'src/generated/prisma/client';
import { formatNameToUsername } from 'src/shared/utils/username.util';

export async function generateUniqueUsername(
  db: Prisma.TransactionClient,
  workspaceId: string,
  name: string,
): Promise<string> {
  const base = formatNameToUsername(name);

  const existingMembers = await db.workspaceMember.findMany({
    where: { workspaceId: workspaceId, username: { startsWith: base } },
    select: { username: true },
  });

  const taken = new Set(existingMembers.map((m) => m.username));

  if (!taken.has(base)) return base;

  let i = 2;
  while (taken.has(`${base}-${i}`)) i++;
  return `${base}-${i}`;
}
