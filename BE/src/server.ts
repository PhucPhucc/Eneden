import 'dotenv/config';
import app from './app.js';

const PORT = process.env.PORT ?? 3001;
app.listen(PORT, () => console.log(`BE running on :${PORT}`));

process.on("SIGINT" as unknown as "mount", () => {
  console.log('SIGINT received, shutting down...');
  process.exit(0);
});

export default app;