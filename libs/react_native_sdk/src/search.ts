import type { ServiceGroup } from './types';

/** Sem maiúsculas nem acentos, para "agua" encontrar "Água". */
const simplify = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

/**
 * Os grupos com os serviços que têm o texto no nome. Se o texto estiver no nome
 * do grupo, ficam todos os serviços dele. Os grupos sem serviços desaparecem.
 */
export function searchServices(
  groups: ServiceGroup[],
  text: string
): ServiceGroup[] {
  const query = simplify(text);
  return groups
    .map((group) => ({
      ...group,
      services: simplify(group.name).includes(query)
        ? group.services
        : group.services.filter(({ name }) => simplify(name).includes(query)),
    }))
    .filter(({ services }) => services.length > 0);
}
