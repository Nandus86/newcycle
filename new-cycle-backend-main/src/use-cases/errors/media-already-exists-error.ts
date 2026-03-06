export class MediaAlreadyExistsError extends Error {
  constructor() {
    super("Mídia com esta chave já existe");
  }
}
