import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";
import { listProductsAction } from "@/app/actions/products";
import { listCategoriesAction } from "@/app/actions/categories";
import { listPostsAction } from "@/app/actions/posts";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseRoutes: MetadataRoute.Sitemap = [
    "",
    "/produtos",
    "/categorias",
    "/blog",
    "/fale-conosco",
    "/empresa",
    "/politicas-de-privacidade",
    "/termos-de-uso",
  ].map((path) => ({
    url: absoluteUrl(path || "/"),
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: path === "" ? 1 : 0.8,
  }));

  const [productsResponse, categoriesResponse, postsResponse] =
    await Promise.all([
      listProductsAction({
        status: "PUBLISHED",
        take: 100,
      }),
      listCategoriesAction({ orderByName: "asc", take: 100 }),
      listPostsAction({
        status: "PUBLISHED",
        take: 100,
      }),
    ]);

  const productEntries: MetadataRoute.Sitemap = productsResponse.success
    ? (productsResponse.data?.products ?? []).map((product) => ({
        url: absoluteUrl(`/produtos/${product.slug}`),
        lastModified: new Date(product.updatedAt ?? product.createdAt),
        changeFrequency: "weekly",
        priority: 0.9,
      }))
    : [];

  const categoryEntries: MetadataRoute.Sitemap = categoriesResponse.success
    ? (categoriesResponse.data?.productCategories ?? []).map((category) => ({
        url: absoluteUrl(`/categorias/${category.slug}`),
        lastModified: new Date(category.updatedAt ?? category.createdAt),
        changeFrequency: "monthly",
        priority: 0.7,
      }))
    : [];

  const postEntries: MetadataRoute.Sitemap = postsResponse.success
    ? (postsResponse.data?.posts ?? []).map((post) => ({
        url: absoluteUrl(`/blog/${post.slug}`),
        lastModified: new Date(post.updatedAt ?? post.createdAt),
        changeFrequency: "weekly",
        priority: 0.6,
      }))
    : [];

  return [...baseRoutes, ...productEntries, ...categoryEntries, ...postEntries];
}
