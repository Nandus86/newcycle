export class PostAlreadyExistsError extends Error {
  constructor() {
    super("Post com esta chave já existe");
  }
}
