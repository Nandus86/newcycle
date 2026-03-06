export class SlugConflictError extends Error {
  constructor() {
    super("Slug already exists.");
  }
}
