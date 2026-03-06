export class MimeTypeRequiredError extends Error {
  constructor() {
    super("Mime type is required");
  }
}
