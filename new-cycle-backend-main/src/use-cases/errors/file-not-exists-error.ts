export class FileNotExistsError extends Error {
  constructor() {
    super("File not exists");
  }
}
