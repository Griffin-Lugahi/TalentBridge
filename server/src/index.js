import express from 'express';

const app = express();
app.use(express.json()); // lets us read JSON request bodies

// A first REST endpoint to check the server is alive
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', app: 'TalentBridge' });
});

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`API running on http://localhost:${port}`));
