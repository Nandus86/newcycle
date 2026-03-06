import node from "@zinnone/eslint-config/node";

export default [
  {
    ignores: [
      "**/node_modules/**",
      "**/build/**",
      "**/dist/**",
      "**/coverage/**",
      "**/.next/**",
      "**/.turbo/**",
      "**/.cache/**",
      "**/out/**",
      "**/.vercel/**",
    ],
  },
  ...node,
];
