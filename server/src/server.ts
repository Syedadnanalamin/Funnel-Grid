import app from "./app";
import config from "./config";
import { initDb } from "./db";

async function main() {
  await initDb();
  app.listen(config.port, () => {
    console.log(`Server is listening on port ${config.port}`);
  });
}

main();

export default app;
