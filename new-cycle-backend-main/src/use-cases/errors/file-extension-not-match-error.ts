export class FileExtensionNotMatchError extends Error {
  constructor() {
    super("File extension not match");
  }
}
