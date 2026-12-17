# Reading Tracker
## Description
The Reading Tracker application allows users keep all their books in one place, and track and manage their progress throughout the year, without needing to manage multiple scattered lists. Users are able to search Open Library's vast catalog, and save books to one of 3 shelves: Want to Read, Currently Reading, and Finished. Users can a;sp track their reading activity with a monthly bar chart of books finished, and a progress bar the tracks their progress towards a yearly reading goal, which they can choose for themselves.

### Pages
- Home Page
- Tracker Page: book search, shelves, monthly and yearly data
- About Page
- Help/How to use Reading Tracker Page


Live site: https://reading-tracker-sigma-one.vercel.app/



## Target Browsers
The application functions perfectly on Chrome and Safari, other browsers are yet to be tested (Firefox, Microsoft Edge, etc.) While the app functions correctly on on iOS Safari when tested, the interface looked more crowded, due to the interface being designed primarily for desktop use.

## Developer Manual

Link: https://github.com/sharamohotti/reading-tracker/blob/main/docs/developer-manual.md


## Installation

### 1. Install Node.js, Github, and create/sign in to Supabase account

### 2. Clone and install dependencies:

- `git clone https://github.com/sharamohotti/reading-tracker.git`
- `cd reading tracker`
- `npm install`

`npm install` will install the following packages:
- `@supabase/supabase-js`: Supabase database client 
- `body-parser`: parses JSON request bodies
- `dotenv` : loads environment vars from `env`
- `express`: web server and routing
- `nodemon`: automatically restarts server when files change

*Chart.js* and *Toastify JS* are front-end libararies that load from the jsDelivr CDN with the `<script>` and `<link>` tags within tracker.html and therefore do not require installation.

### 3. Set up Supabase Database
 Create a new Supabase project, and create a table named `books`, with the following columns:

 | Column | Type | Can be empty? | Default |
|---|---|---|---|
| `id` | int8 | No | auto |
| `created_at` | timestamptz | No | `now()` |
| `ol_key` | text | No | — |
| `title` | text | No | — |
| `author` | text | Yes | — |
| `cover_id` | int8 | Yes | — |
| `first_publish_year` | int8 | Yes | — |
| `shelf` | text | No | `want-to-read` |
| `finished_at` | date | Yes | — |

- `shelf` default must be "want-to-read", without quotation marks or the application with throw an error
- make sure Data API is enabled for the table
- turn on RLS and add SELECT, INSERT, and UPDATE policies for `anon`

### 4. Create `.env` file
Add a file named `.env` ninto the reading tracker file (outside public). Add the following to the file:

- `SUPABASE_URL` = project-url
- `SUPABASE_KEY` = anon-public-key

(Both of these values can be found under under API keys in Project Settings within Supabase.)

- create a file called `.gitignore` and add write `.env` on the first line


## Running Application

- Run `npm start` in terminal and open localhost:3000 in browser

### Deploying
1. Import Github repo into Vercel and add the two environmental variables from `.env`, SUPABASE_URL and SUPABASE_KEY
2. Click deploy
3. Constantly push to git so that Vercel can redeploy and update its server.

## Tests
No automated tests have been designed yet. To test whether the application was successfully adding to books to memory with the shelves, the Supabase Table were manually checked to confirm whether the books showed up as new rows.

## API Endpoints

| Method | Path | Request | What it does | 
|---|---|---|---|
| GET | `/books` | — | Returns all saved books, most recently finished first | 
| POST | `/books` | JSON body: `ol_key`, `title`, `author`, `cover_id`, `first_publish_year` | Saves a book to Want to Read | 
| PATCH | `/books/:id` | JSON body: `shelf` | Moves a book to another shelf; sets `finished_at` when finished, clears it otherwise. Valid shelf values limited to: `want-to-read`, `currently-reading`, and `finished` | 
| GET | `/search?q=` | Query: search text | Searches Open Library and returns up to 10 simplified results | 

### Cover Images
Covers are not stored, they must be built using the image URL from `cover id`:
https://covers.openlibrary.org/b/id/{cover_id}-M.jpg


## Known Bugs
- The lists are not unique for each user, as in there are no separate accounts yet, so everyone shares the same exact shelves and reading lists.
- Duplicate books can be added
- Users are unable to remove a book from the finished shelf
- Book search spelling cannot have any spelling mistakes or the application will be unable to pull up the correct books, or in most cases no books at all. Requires strict matching.


## Roadmap for Future Development

1. **User accounts** : Can be possible if we incorporate Supabase Auth, so each reader has their own shelves, with RLS policies limited to each user's rows.
2. **Remove books** : Add a `DELETE /books/:id` endpoint and a remove button.
3. **Prevent duplicates** : Add code that checks `ol_key` before inserting, or by adding code that requires each addition to be unique.
4. **Store the reading goal in the database** : This would allow the goal to remain the same as the user they are attached to moves across devices.
6. **Automated tests**: Creation of automated tests for the API endpoints. 
7. **More book details** : Adding useful details such as page counts, ratings and notes.
