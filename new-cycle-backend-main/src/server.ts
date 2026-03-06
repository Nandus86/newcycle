import { app } from "./app.ts";
import { env } from "./config/env.ts";

app.listen({ host: "0.0.0.0", port: env.PORT }).then(() => {
  console.log(
    `🚀 HTTP Server Running!\n\nhttp://localhost:${env.PORT}/health to check if the server is running`,
  );
});
