import { app } from "./app";
import { env } from "./config/env";

app.listen(env.port, () => {
  console.log(`Intim Medical API running on http://localhost:${env.port}`);
  console.log(`Allowed front-end origin (CORS): ${env.frontendUrl}`);
});
