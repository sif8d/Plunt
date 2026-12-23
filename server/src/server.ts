import { createServer } from "node:http";

import "./config/env.ts";
import { app } from "./app/app.ts";
import { initSocket } from "./app/realtime/index.ts";
import { connectDb } from "./config/db.ts";
import { env } from "./config/env.ts";
import { startDeletionScheduler } from "./app/modules/user/deletionScheduler.ts";

await connectDb(env.dbUri);
startDeletionScheduler();

const httpServer = createServer(app);
initSocket(httpServer);

httpServer.listen(env.port, () => {
  console.log(`Server is running on http://localhost:${env.port}`);
});
