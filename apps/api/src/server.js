import app from './app.js';
import { prisma } from './lib/prisma.js';
const port = Number(process.env.PORT || 3333);

const server = app.listen(port, () => {
  console.log(`Coliseu API disponível em http://localhost:${port}`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  });
}
