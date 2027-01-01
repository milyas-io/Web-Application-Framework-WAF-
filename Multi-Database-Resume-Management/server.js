require('dotenv').config();
const express = require('express');
const path = require('path');
const methodOverride = require('method-override');
const connectDatabases = require('./config/db');
const createModels = require('./models');
const productRoutes = require('./routes/productRoutes');
const resumeRoutes = require('./routes/resumeRoutes');

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => res.redirect('/resumes'));
app.use('/api/products', productRoutes);
app.use('/resumes', resumeRoutes);

app.use((req, res) => {
  if (req.originalUrl.startsWith('/api/')) return res.status(404).json({ success: false, message: 'API route not found' });
  res.status(404).render('error', { title: 'Page not found', message: 'The requested page does not exist.' });
});
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || 500;
  if (req.originalUrl.startsWith('/api/')) return res.status(status).json({ success: false, message: err.message || 'Server error' });
  res.status(status).render('error', { title: 'Error', message: err.message || 'Something went wrong.' });
});

async function start() {
  try {
    const connections = await connectDatabases();
    app.locals.models = createModels(connections.local, connections.remote);
    const port = process.env.PORT || 3000;
    app.listen(port, () => console.log(`Server running at http://localhost:${port}`));
  } catch (error) {
    console.error('Application could not start:', error.message);
    process.exit(1);
  }
}
if (require.main === module) start();
module.exports = { app, start };
