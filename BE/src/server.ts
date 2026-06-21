import 'dotenv/config';
import app from './app.ts';
import { on } from 'process';

const PORT = process.env.PORT ?? 3001;
app.listen(PORT, () => console.log(`BE running on :${PORT}`));

on("SIGINT" as unknown as "mount", () => {
  console.log('SIGINT received, shutting down...');
  process.exit(0);
});

