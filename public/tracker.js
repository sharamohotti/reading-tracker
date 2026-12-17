console.log("tracker.js is connected");

let finishedChart;

async function loadShelves() {
  const response = await fetch("/books");
  const books = await response.json();

  const wantToRead = document.querySelector("#want-to-read");
  const currentlyReading = document.querySelector("#currently-reading");
  const finished = document.querySelector("#finished");

  wantToRead.innerHTML = "";
  currentlyReading.innerHTML = "";
  finished.innerHTML = "";

  books.forEach((book) => {
    const item = document.createElement("li");
    if (book.cover_id) {
      const img = document.createElement("img");
      img.src = `https://covers.openlibrary.org/b/id/${book.cover_id}-S.jpg`;
      img.alt = book.title;
      item.appendChild(img);
    } else {
      const placeholder = document.createElement("div");
      placeholder.classList.add("cover-placeholder");
      img.classList.add("shelf-cover");
      item.appendChild(placeholder);
    }

    const name = document.createElement("h4");
    name.textContent = book.title;

    const author = document.createElement("p");
    author.textContent = book.author;

    item.appendChild(name);
    item.appendChild(author);

    let buttonText;
    let nextShelf;

    if (book.shelf === "want-to-read") {
      buttonText = "Start Reading";
      nextShelf = "currently-reading";
    } else if (book.shelf === "currently-reading") {
      buttonText = "Mark Finished";
      nextShelf = "finished";
    }

    if (nextShelf) {
      const moveButton = document.createElement("button");
      moveButton.textContent = buttonText;

      moveButton.addEventListener("click", async () => {
        const response = await fetch(`/books/${book.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ shelf: nextShelf }),
        });

        if (response.ok) {
          loadShelves();
        } else {
          moveButton.textContent = "Error – try again";
        }
      });

      item.appendChild(moveButton);
    }

    if (book.shelf === "want-to-read") {
      wantToRead.appendChild(item);
    } else if (book.shelf === "currently-reading") {
      currentlyReading.appendChild(item);
    } else if (book.shelf === "finished") {
      finished.appendChild(item);
    }
  });

  drawFinishedChart(books);
  updateGoal(books);
  limitList(wantToRead, 5);
  limitList(currentlyReading, 5);
  limitList(finished, 5);
}

loadShelves();

function getReadingGoal() {
  return Number(localStorage.getItem("readingGoal")) || 20;
}

const goalForm = document.querySelector("#reading-goal-form");
const goalInput = document.querySelector("#reading-goal-input");

goalInput.value = getReadingGoal();

goalForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const newGoal = Number(goalInput.value);
  if (newGoal > 0) {
    localStorage.setItem("readingGoal", newGoal);
    loadShelves();
  }
});

const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#search-input");
const resultsBox = document.querySelector("#search-results");

searchForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const query = searchInput.value.trim();
  if (!query) return;

  const response = await fetch(`/search?q=${encodeURIComponent(query)}`);
  const books = await response.json();

  resultsBox.innerHTML = "";

  if (books.length === 0) {
    const message = document.createElement("p");
    message.classList.add("search-message");
    message.textContent = "No books found. Try another search.";
    resultsBox.appendChild(message);
  }

  books.forEach((book) => {
    const card = document.createElement("div");
    card.classList.add("book-card");

    if (book.cover_id) {
      const img = document.createElement("img");
      img.src = `https://covers.openlibrary.org/b/id/${book.cover_id}-M.jpg`;
      img.alt = book.title;
      card.appendChild(img);
    } else {
      const placeholder = document.createElement("div");
      placeholder.classList.add("cover-placeholder");
      card.appendChild(placeholder);
    }


    const name = document.createElement("h3");
    name.textContent = book.title;

    const author = document.createElement("p");
    author.textContent = book.author ?? "Unknown author";

    const year = document.createElement("p");
    year.textContent = book.first_publish_year ?? "Year unknown";

    const addToShelfButton = document.createElement("button");
    addToShelfButton.textContent = "+ Add to Shelf";

    addToShelfButton.addEventListener("click", async () => {
      const response = await fetch("/books", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(book),
      });

      if (response.ok) {
        addToShelfButton.textContent = "Added ✓";
        addToShelfButton.disabled = true;
        loadShelves();

        Toastify({
          text: "Book Added to Want to Read!",
          duration: 3000,
          gravity: "bottom",
          position: "right",
          style: {
            background: "#38598b",
          },
        }).showToast();
      } else {
        addToShelfButton.textContent = "Error – try again";
      }
    });

    card.appendChild(name);
    card.appendChild(author);
    card.appendChild(year);
    card.appendChild(addToShelfButton);

    resultsBox.appendChild(card);
  });
});

function drawFinishedChart(books) {
  const thisYear = new Date().getFullYear();
  const counts = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

  books.forEach((book) => {
    if (book.finished_at) {
      const year = Number(book.finished_at.slice(0, 4));
      const month = Number(book.finished_at.slice(5, 7)) - 1;
      if (year === thisYear) {
        counts[month] = counts[month] + 1;
      }
    }
  });

  if (finishedChart) {
    finishedChart.destroy();
  }

  const canvas = document.querySelector("#monthly-reading-chart");
  finishedChart = new Chart(canvas, {
    type: "bar",
    data: {
      labels: [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ],
      datasets: [
        {
          label: "Books finished",
          data: counts,
          backgroundColor: "#113f67",
        },
      ],
    },
    options: {
      scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
    },
  });
}

function updateGoal(books) {
  const goal = getReadingGoal();
  const thisYear = new Date().getFullYear();

  const finishedThisYear = books.filter(
    (book) =>
      book.finished_at && Number(book.finished_at.slice(0, 4)) === thisYear,
  ).length;

  document.querySelector("#yearly-reading-progress").value = finishedThisYear;
  document.querySelector("#yearly-reading-progress").max = goal;
  document.querySelector("#yearly-reading-text").textContent =
    `${finishedThisYear} out of ${goal} books read`;
}

function limitList(list, limit) {
  const oldButton = list.parentElement.querySelector(".see-more");
  if (oldButton) {
    oldButton.remove();
  }

  const items = list.querySelectorAll("li");
  if (items.length <= limit) return;

  items.forEach((item, index) => {
    if (index >= limit) {
      item.classList.add("hidden");
    }
  });

  const hiddenCount = items.length - limit;
  const button = document.createElement("button");
  button.classList.add("see-more");
  button.textContent = `See more (${hiddenCount})`;

  button.addEventListener("click", () => {
    items.forEach((item, index) => {
      if (index >= limit) {
        item.classList.toggle("hidden");
      }
    });
    button.textContent = button.textContent.startsWith("See more")
      ? "See less"
      : `See more (${hiddenCount})`;
  });

  list.parentElement.appendChild(button);
}
