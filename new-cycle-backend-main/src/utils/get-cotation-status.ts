import { CotationStatus } from "@prisma/client";

export function getCotationStatus(
  status: string,
  defaultStatus: CotationStatus = CotationStatus.PENDING,
): CotationStatus {
  if (Object.values(CotationStatus).includes(status as CotationStatus)) {
    return status as CotationStatus;
  }

  return defaultStatus;
}
