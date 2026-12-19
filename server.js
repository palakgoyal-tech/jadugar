require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const Expense = require('./src/models/Expense');

const app = express();
app.use(express.json());
app.use(express.static('public'));

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection failed:', err.message));

app.get('/api/expenses', async (req, res) => {
  try {
    const expenses = await Expense.find().sort({ date: -1 });
    res.json(expenses);
  } catch (err) { res.status(500).json({ error: 'Could not load expenses' }); }
});

app.post('/api/expenses', async (req, res) => {
  try {
    const { title, amount, category, date } = req.body;
    if (!title || !amount || Number(amount) <= 0) return res.status(400).json({ error: 'Enter a title and positive amount' });
    const expense = await Expense.create({ title, amount: Number(amount), category: category || 'Other', date: date || new Date() });
    res.status(201).json(expense);
  } catch (err) { res.status(400).json({ error: 'Could not add expense' }); }
});

app.delete('/api/expenses/:id', async (req, res) => {
  try {
    const deleted = await Expense.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Expense not found' });
    res.json({ message: 'Expense deleted' });
  } catch (err) { res.status(400).json({ error: 'Invalid expense ID' }); }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Expense Tracker running at http://localhost:${port}`));
