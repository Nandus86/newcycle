export class FileUploadError extends Error {
  constructor(message: string) {
    super(message || "Failed to upload file");
  }
}
