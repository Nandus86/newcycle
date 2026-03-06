export class ProductCategoryAlreadyExistsError extends Error {
  constructor() {
    super("Product category already exists");
  }
}
