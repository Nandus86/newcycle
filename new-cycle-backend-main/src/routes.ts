import { FastifyInstance } from "fastify";
import { usersRegisterController } from "@/controllers/users/users-register-controller.ts";
import { healthCheck } from "@/controllers/health-check-controller.ts";
import { usersAuthenticateController } from "./controllers/users/users-authenticate-controller.ts";
import { verifyJWT } from "./middlewares/verify-jwt.ts";
import { verifyServer } from "./middlewares/verify-server.ts";
import { usersProfileController } from "./controllers/users/users-profile-controller.ts";
import { usersUpdateController } from "./controllers/users/users-update-controller.ts";
import { productCategoriesRegisterController } from "./controllers/product-categories/product-categories-register-controller.ts";
import { productCategoriesUpdateController } from "./controllers/product-categories/product-categories-update-controller.ts";
import { productCategoriesDeleteController } from "./controllers/product-categories/product-categories-delete-controller.ts";
import { productCategoriesListController } from "./controllers/product-categories/product-categories-list-controller.ts";
import { productCategoriesRetrieveOneController } from "./controllers/product-categories/product-categories-retrieve-one-controller.ts";
import { productCategoriesRetrieveBySlugController } from "./controllers/product-categories/product-categories-retrieve-by-slug-controller.ts";
import { contactsRetrieveOneController } from "./controllers/contacts/contacts-retrieve-one-controller.ts";
import { contactsListController } from "./controllers/contacts/contacts-list-controller.ts";
import { contactsRegisterController } from "./controllers/contacts/contacts-register-controller.ts";
import { contactsUpdateController } from "./controllers/contacts/contacts-update-controller.ts";
import { contactsDeleteController } from "./controllers/contacts/contacts-delete-controller.ts";
import { contactsExportCsvController } from "./controllers/contacts/contacts-export-csv-controller.ts";
import { mediasInitController } from "./controllers/medias/medias-init-controller.ts";
import { mediasUploadController } from "./controllers/medias/medias-upload-controller.ts";
import { mediasDeleteController } from "./controllers/medias/medias-delete-controller.ts";
import { mediasRetrieveOneController } from "./controllers/medias/medias-retrieve-one-controller.ts";
import { mediasUpdateController } from "./controllers/medias/medias-update-controller.ts";
import { mediasListController } from "./controllers/medias/medias-list-controller.ts";
import { postsRegisterController } from "./controllers/posts/posts-register-controller.ts";
import { postsDeleteController } from "./controllers/posts/posts-delete-controller.ts";
import { postsUpdateController } from "./controllers/posts/posts-update-controller.ts";
import { postsRetrieveOneController } from "./controllers/posts/posts-retrive-one-controller.ts";
import { postsRetrieveBySlugController } from "./controllers/posts/posts-retrieve-by-slug-controller.ts";
import { postsListController } from "./controllers/posts/posts-list-controller.ts";
import { productSpecificationsRegisterController } from "./controllers/product-specifications/product-specifications-register-controller.ts";
import { productSpecificationsDeleteController } from "./controllers/product-specifications/product-specifications-delete-controller.ts";
import { productSpecificationsUpdateController } from "./controllers/product-specifications/product-specifications-update-controller.ts";
import { productSpecificationsRetrieveOneController } from "./controllers/product-specifications/product-specifications-retrieve-one-controller.ts";
import { productSpecificationsListController } from "./controllers/product-specifications/product-specifications-list-controller.ts";
import { productsRegisterController } from "./controllers/products/products-register-controller.ts";
import { productsDeleteController } from "./controllers/products/products-delete-controller.ts";
import { productsUpdateController } from "./controllers/products/products-update-controller.ts";
import { productsUpdateStatusController } from "./controllers/products/products-update-status-controller.ts";
import { productsUpdateFeaturedController } from "./controllers/products/products-update-featured-controller.ts";
import { productsRetrieveOneController } from "./controllers/products/products-retrieve-one-controller.ts";
import { productsRetrieveBySlugController } from "./controllers/products/products-retrieve-by-slug-controller.ts";
import { productsListController } from "./controllers/products/products-list-controller.ts";
import { productsListComplementaryController } from "./controllers/products/products-list-complementary-controller.ts";
import { quotesRegisterController } from "./controllers/quotes/quotes-register-controller.ts";
import { quotesUpdateController } from "./controllers/quotes/quotes-update-controller.ts";
import { quotesDeleteController } from "./controllers/quotes/quotes-delete-controller.ts";
import { quotesRetrieveOneController } from "./controllers/quotes/quotes-retrieve-one-controller.ts";
import { quotesListController } from "./controllers/quotes/quotes-list-controller.ts";
import { postsUpdateStatusController } from "./controllers/posts/posts-update-status-controller.ts";
import { bannersRegisterController } from "./controllers/banners/banners-register-controller.ts";
import { bannersDeleteController } from "./controllers/banners/banners-delete-controller.ts";
import { bannersListController } from "./controllers/banners/banners-list-controller.ts";
import { bannersUpdateController } from "./controllers/banners/banners-update-controller.ts";
import { bannersRetrieveOneController } from "./controllers/banners/banners-retrieve-one-controller.ts";
import { logsListController } from "./controllers/logs/logs-list-controller.ts";
import { partnerLogosRegisterController } from "./controllers/partner-logos/partner-logos-register-controller.ts";
import { partnerLogosDeleteController } from "./controllers/partner-logos/partner-logos-delete-controller.ts";
import { partnerLogosListController } from "./controllers/partner-logos/partner-logos-list-controller.ts";
import { partnerLogosUpdateController } from "./controllers/partner-logos/partner-logos-update-controller.ts";
import { partnerLogosRetrieveOneController } from "./controllers/partner-logos/partner-logos-retrieve-one-controller.ts";
import { galleryRegisterController } from "./controllers/gallery/gallery-register-controller.ts";
import { galleryDeleteController } from "./controllers/gallery/gallery-delete-controller.ts";
import { galleryListController } from "./controllers/gallery/gallery-list-controller.ts";
import { galleryUpdateController } from "./controllers/gallery/gallery-update-controller.ts";
import { galleryRetrieveOneController } from "./controllers/gallery/gallery-retrieve-one-controller.ts";

export async function routes(app: FastifyInstance) {
  /*
   * Public routes
   */
  app.get("/health", healthCheck);
  app.post(
    "/sessions",
    { onRequest: [verifyServer] },
    usersAuthenticateController,
  );
  app.post(
    "/contacts",
    { onRequest: [verifyServer] },
    contactsRegisterController,
  );
  app.post("/quotes", { onRequest: [verifyServer] }, quotesRegisterController);
  app.get(
    "/products/slug/:slug",
    { onRequest: [verifyServer] },
    productsRetrieveBySlugController,
  );
  app.get(
    "/products/:id/complementary",
    { onRequest: [verifyServer] },
    productsListComplementaryController,
  );
  app.get(
    "/products/:id",
    { onRequest: [verifyServer] },
    productsRetrieveOneController,
  );
  app.get("/products", { onRequest: [verifyServer] }, productsListController);
  app.get(
    "/product-categories",
    { onRequest: [verifyServer] },
    productCategoriesListController,
  );
  app.get(
    "/product-categories/slug/:slug",
    { onRequest: [verifyServer] },
    productCategoriesRetrieveBySlugController,
  );
  app.get(
    "/product-categories/:id",
    { onRequest: [verifyServer] },
    productCategoriesRetrieveOneController,
  );
  app.get(
    "/medias/:id",
    { onRequest: [verifyServer] },
    mediasRetrieveOneController,
  );
  app.get(
    "/posts/slug/:slug",
    { onRequest: [verifyServer] },
    postsRetrieveBySlugController,
  );
  app.get(
    "/posts/:id",
    { onRequest: [verifyServer] },
    postsRetrieveOneController,
  );
  app.get("/posts", { onRequest: [verifyServer] }, postsListController);
  app.get(
    "/product-specifications",
    { onRequest: [verifyServer] },
    productSpecificationsListController,
  );
  app.get(
    "/product-specifications/:id",
    { onRequest: [verifyServer] },
    productSpecificationsRetrieveOneController,
  );
  app.get("/banners", { onRequest: [verifyServer] }, bannersListController);
  app.get(
    "/banners/:id",
    { onRequest: [verifyServer] },
    bannersRetrieveOneController,
  );
  app.get(
    "/partner-logos",
    { onRequest: [verifyServer] },
    partnerLogosListController,
  );
  app.get(
    "/partner-logos/:id",
    { onRequest: [verifyServer] },
    partnerLogosRetrieveOneController,
  );
  app.get("/gallery", { onRequest: [verifyServer] }, galleryListController);
  app.get(
    "/gallery/:id",
    { onRequest: [verifyServer] },
    galleryRetrieveOneController,
  );
  app.get(
    "/quotes/:id",
    { onRequest: [verifyServer] },
    quotesRetrieveOneController,
  );

  /*
   * Private routes
   */

  // Users
  app.post("/users", { onRequest: [verifyJWT] }, usersRegisterController);
  app.put("/users/:id", { onRequest: [verifyJWT] }, usersUpdateController);
  app.get("/me", { onRequest: [verifyJWT] }, usersProfileController);

  // Logs
  app.get("/logs", { onRequest: [verifyJWT] }, logsListController);

  // Product categories
  app.post(
    "/product-categories",
    { onRequest: [verifyJWT] },
    productCategoriesRegisterController,
  );
  app.put(
    "/product-categories/:id",
    { onRequest: [verifyJWT] },
    productCategoriesUpdateController,
  );
  app.delete(
    "/product-categories/:id",
    { onRequest: [verifyJWT] },
    productCategoriesDeleteController,
  );

  // Contacts
  app.put(
    "/contacts/:id",
    { onRequest: [verifyJWT] },
    contactsUpdateController,
  );
  app.delete(
    "/contacts/:id",
    { onRequest: [verifyJWT] },
    contactsDeleteController,
  );
  app.get("/contacts", { onRequest: [verifyJWT] }, contactsListController);
  app.get(
    "/contacts/:id",
    { onRequest: [verifyJWT] },
    contactsRetrieveOneController,
  );
  app.get(
    "/contacts/export/csv",
    { onRequest: [verifyJWT] },
    contactsExportCsvController,
  );

  // Media
  app.post("/medias/init", { onRequest: [verifyJWT] }, mediasInitController);
  app.get(
    "/medias/:id/upload",
    { onRequest: [verifyJWT] },
    mediasUploadController,
  );
  app.delete("/medias/:id", { onRequest: [verifyJWT] }, mediasDeleteController);
  app.get("/medias", { onRequest: [verifyJWT] }, mediasListController);
  app.put("/medias/:id", { onRequest: [verifyJWT] }, mediasUpdateController);

  // Post
  app.post("/posts", { onRequest: [verifyJWT] }, postsRegisterController);
  app.delete("/posts/:id", { onRequest: [verifyJWT] }, postsDeleteController);
  app.put("/posts/:id", { onRequest: [verifyJWT] }, postsUpdateController);
  app.patch(
    "/posts/:id/status",
    { onRequest: [verifyJWT] },
    postsUpdateStatusController,
  );

  // Product Specifications
  app.post(
    "/product-specifications",
    { onRequest: [verifyJWT] },
    productSpecificationsRegisterController,
  );
  app.delete(
    "/product-specifications/:id",
    { onRequest: [verifyJWT] },
    productSpecificationsDeleteController,
  );
  app.put(
    "/product-specifications/:id",
    { onRequest: [verifyJWT] },
    productSpecificationsUpdateController,
  );

  // Products
  app.post("/products", { onRequest: [verifyJWT] }, productsRegisterController);
  app.delete(
    "/products/:id",
    { onRequest: [verifyJWT] },
    productsDeleteController,
  );
  app.put(
    "/products/:id",
    { onRequest: [verifyJWT] },
    productsUpdateController,
  );
  app.patch(
    "/products/:id/status",
    { onRequest: [verifyJWT] },
    productsUpdateStatusController,
  );
  app.patch(
    "/products/:id/featured",
    { onRequest: [verifyJWT] },
    productsUpdateFeaturedController,
  );

  // Quotes
  app.put("/quotes/:id", { onRequest: [verifyJWT] }, quotesUpdateController);
  app.delete("/quotes/:id", { onRequest: [verifyJWT] }, quotesDeleteController);
  app.get("/quotes", { onRequest: [verifyJWT] }, quotesListController);

  // Banners
  app.post("/banners", { onRequest: [verifyJWT] }, bannersRegisterController);
  app.put("/banners/:id", { onRequest: [verifyJWT] }, bannersUpdateController);
  app.delete(
    "/banners/:id",
    { onRequest: [verifyJWT] },
    bannersDeleteController,
  );

  // Partner logos
  app.post(
    "/partner-logos",
    { onRequest: [verifyJWT] },
    partnerLogosRegisterController,
  );
  app.put(
    "/partner-logos/:id",
    { onRequest: [verifyJWT] },
    partnerLogosUpdateController,
  );
  app.delete(
    "/partner-logos/:id",
    { onRequest: [verifyJWT] },
    partnerLogosDeleteController,
  );

  // Gallery
  app.post("/gallery", { onRequest: [verifyJWT] }, galleryRegisterController);
  app.put("/gallery/:id", { onRequest: [verifyJWT] }, galleryUpdateController);
  app.delete(
    "/gallery/:id",
    { onRequest: [verifyJWT] },
    galleryDeleteController,
  );
}
