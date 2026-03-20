import express, { Request, Response } from 'express';
import 'dotenv/config';

console.log(">>> INITIALIZING SERVER [DEBUG VER]...");
console.log(">>> NODE_ENV:", process.env.NODE_ENV);

const app = express();

app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', debug: true });
});

app.get('/', (req: Request, res: Response) => {
  res.send("Backend Online - Debug Mode");
});

const PORT = process.env.PORT || 8080;
console.log(`>>> Attempting to listen on ${PORT}`);

try {
  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`🚀 DEBUG SERVER READY ON PORT ${PORT}`);
  });
} catch (err) {
  console.error("!!! FAILED TO LISTEN:", err);
}

export default app;
