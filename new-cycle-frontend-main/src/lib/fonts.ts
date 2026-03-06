import localFont from "next/font/local";

export const raleway = localFont({
  src: [
    {
      path: "../../public/raleway-v37-latin-regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/raleway-v37-latin-600.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "../../public/raleway-v37-latin-700.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-raleway",
  display: "swap",
});

export const montserrat = localFont({
  src: [
    {
      path: "../../public/montserrat-v31-latin-regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/montserrat-v31-latin-600.woff2",
      weight: "600",
      style: "normal",
    },
  ],
  variable: "--font-montserrat",
  display: "swap",
});
