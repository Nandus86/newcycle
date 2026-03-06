import { Status } from "@prisma/client";

export function getStatus(status: string): Status {
  let response: Status;

  if (status === "PUBLISHED") {
    response = Status.PUBLISHED;
  } else {
    response = Status.DRAFT;
  }

  return response;
}
