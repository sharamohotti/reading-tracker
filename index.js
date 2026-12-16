const express = require('express');
const bodyParser = require('body-parser');
const supabaseClient = require('@supabase/supabase-js');
const dotenv = require('dotenv');

const app = express();
const port = 3000;
dotenv.config();

app.use(bodyParser.json());
app.use(express.static(__dirname + '/public'));

// Initialize Supabase Client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = supabaseClient.createClient(supabaseUrl, supabaseKey);

app.get('/', (req, res) => {
  res.sendFile('public/home.html', { root: __dirname });
});

app.get('/books', async (req, res) => {
  console.log('Attempting to get all Books');

  const { data, error } = await supabase.from('books').select();

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: 'An error occurred when attempting to retrieve your data',
    });
  } else {
    console.log(`Recieved Data: ${JSON.stringify(data)}`);
    res.json(data);
  }
});

app.post('/books', async (req, res) => {
  console.log('Attempting to add book');
  console.log(`Request: ${JSON.stringify(req.body)}`);

  const ol_key = req.body.ol_key;
  const title = req.body.title;
  const author = req.body.author;
  const cover_id = req.body.cover_id;
  const first_publish_year = req.body.first_publish_year;



  const { data, error } = await supabase
    .from('books')
    .insert([
      {
        ol_key: ol_key,
        title: title,
        author: author,
        cover_id: cover_id,
        first_publish_year: first_publish_year
      },
    ])
    .select();

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: 'An error occurred when attempting to save your data',
    });
  } else {
    console.log(`Saved Data: ${JSON.stringify(data)}`);
    res.json(data);
  }
});



app.patch('/books/:id', async (req, res) => {
  const id = req.params.id;        
  
  const shelf = req.body.shelf;

  const allowedShelves = ['want-to-read', 'currently-reading', 'finished'];

  if (!allowedShelves.includes(shelf)) {
    res.statusCode = 400;
    res.json({ message: `${shelf} is not a valid shelf` });
    return;
  }

  let finished_at;

  if (shelf === 'finished') {
    finished_at = new Date().toISOString().slice(0, 10);
  } else {
    finished_at = null;
  }

  const { data, error } = await supabase
    .from('books')
    .update({ finished_at: finished_at, shelf: shelf })
    .eq('id', id)
    .select();

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: 'An error occurred when attempting to update your data',
    });
  } else {
    console.log(`Updated Data: ${JSON.stringify(data)}`);
    res.json(data);
  } 
});

app.get('/search', async (req, res) => {
  const query = req.query.q;
  console.log(`Searching books for: ${query}`);

  // 1. Reject empty searches
  if (!query) {
    res.statusCode = 400;
    res.json({ message: 'Please provide a search term' });
    return;
  }

  // 2. Build the outside API's URL safely
  const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=10`;

  try {
    // 3. Ask the outside API
    const response = await fetch(url);

    if (!response.ok) {
      res.statusCode = 502;
      res.json({ message: 'The book service is not responding' });
      return;
    }

    const apiData = await response.json();

    // 4. Keep only what the front end needs, renamed to our column names
    const books = apiData.docs.map((item) => {
      return {
        ol_key: item.key,
        title: item.title,
        author: item.author_name?.[0] ?? null,
        cover_id: item.cover_i ?? null,
        first_publish_year: item.first_publish_year ?? null,
      };
    });

    // 5. Send the clean list back
    res.json(books);

  } catch (err) {
    console.log(`Error: ${err}`);
    res.statusCode = 500;
    res.json({ message: 'An error occurred while searching' });
  }
});


app.listen(port, () => {
  console.log(`App is available on port: ${port}`);
});
