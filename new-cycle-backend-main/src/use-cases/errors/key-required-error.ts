export class KeyRequiredError extends Error {
  constructor() {
    super("Key is required");
  }
}
