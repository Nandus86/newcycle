import { envClient } from "@/lib/env.client";

const SPACE_URL = envClient.NEXT_PUBLIC_SPACE_ENDPOINT;

export const assets = {
  logos: {
    colored: `${SPACE_URL}/uploads/1758890514246-b5648e11-1e86-494e-9234-aec7c1d528a8-logo.svg`,
    white: `${SPACE_URL}/uploads/1760368436881-4e2c36b3-526e-4d1f-9441-0d99d85adfe1-logo-branca.svg`,
    lion: `${SPACE_URL}/uploads/1761929253253-619dabe8-f068-49ef-9a1b-df992ddf6ec2-logo-header-1.svg`,
    grupo: `${SPACE_URL}/uploads/1761941419115-1d97c37b-1fcb-4b97-bc23-aba92c126703-vector.svg`,
    neuro: `${SPACE_URL}/uploads/1763496041918-418a0fb2-bf1b-472c-879e-150d1d91a6b4-design-sem-nome-5.webp`,
    fef: `${SPACE_URL}/uploads/1763496049119-64b58c59-f0c5-4be8-90bf-ffd420634607-design-sem-nome-1.webp`,
    cervim: `${SPACE_URL}/uploads/1763496047297-31de5cbb-3fca-4d6a-93a8-4089064b25f3-design-sem-nome-2.webp`,
    principe: `${SPACE_URL}/uploads/1763496045488-99695b5f-ce49-4e45-9cbd-546fd592a3b7-design-sem-nome-3.webp`,
    apae: `${SPACE_URL}/uploads/1763496039215-2352d38f-40e8-40cc-a37d-5158ad0d1880-design-sem-nome.webp`,
    unifev: `${SPACE_URL}/uploads/1763496043707-b35ee816-5a7d-4b0a-b008-7c71f596c953-design-sem-nome-4.webp`,
  },
  geral: {
    footerDivider: `${SPACE_URL}/uploads/1760373900451-d59e279c-e81d-47b7-bef4-ad389c37a3a4-new-cycle-divider.svg`,
  },
  why: {
    truck: `${SPACE_URL}/uploads/1765463317647-fa315912-22c6-463a-8f82-c6e57e4047e0-carros.webp`,
    callcenter: `${SPACE_URL}/uploads/1765463321719-4412d774-e1ff-459f-b196-e1bc4c4dfb25-assist-tecnica-editada.webp`,
    lion: `${SPACE_URL}/uploads/1765463319902-9bbe33cf-eb6c-46fa-99c1-c190bd06a58f-empresa.webp`,
  },
  tetimonials: {
    rodrigo: `${SPACE_URL}/uploads/1762023228906-c9b9030e-bf18-466e-8079-6d66c262e41b-output.mp4`,
    andreas: `${SPACE_URL}/uploads/1768848309121-af3bad2c-a438-4ff1-8af9-edf2e1c89346-compresseddepoimento-andreas.mp4`,
    ana: `${SPACE_URL}/uploads/1768848305865-34202cc8-f29b-47e4-bb03-f0ddcae5eda2-compresseddepoimento-prof-ana-paula.mp4`,
    alessandra: `${SPACE_URL}/uploads/1768848303869-a918f094-0af8-4a79-a763-7da1fb032635-compressedentrevista-alessandra-editado.mp4`,
    eugenia: `${SPACE_URL}/uploads/1768848300352-aa5b13d2-3c90-4c44-b037-24bf54cb5532-compressedentrevista-eugenia-editado.mp4`,
    institucional: `${SPACE_URL}/uploads/1763133473574-f81f56f2-bebe-4632-a64a-b97a18ca1d49-output.mp4`,
  },
  history: {
    start: `${SPACE_URL}/uploads/1763141352223-65d7a5dd-a3c3-442f-83de-deb9bb604276-4.webp`,
    one: `${SPACE_URL}/uploads/1763141360944-f30875bc-d2f9-4dd6-8bfe-c99d2488b840-5.webp`,
    two: `${SPACE_URL}/uploads/1763141359029-28d0486a-e6e8-4280-9fcf-5e7108941218-6.webp`,
    three: `${SPACE_URL}/uploads/1763141357249-d4cdb5c4-0ef4-43e5-88aa-90f93d7e92a5-7.webp`,
    four: `${SPACE_URL}/uploads/1763141355344-e5393d6e-ad69-4aa3-9fa2-807f2a264b35-8.webp`,
    now: `${SPACE_URL}/uploads/1763141362720-23412df3-0449-4b13-8408-293b9dd17032-9.webp`,
  },
} as const;

export function getMediaUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${SPACE_URL}${normalizedPath}`;
}
