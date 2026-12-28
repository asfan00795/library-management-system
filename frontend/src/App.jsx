import { useEffect, useState } from "react";
import "./App.css";

const API = import.meta.env.VITE_API_URL;

function App() {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    title: "",
    author: "",
    category: "",
    quantity: 1
  });

  async function fetchBooks() {
    try {
      const response = await fetch(`${API}/api/books`);

      if (!response.ok) throw new Error("Unable to load books");

      const data = await response.json();
      setBooks(data);
    } catch (error) {
      alert(error.message);
    }
  }

  useEffect(() => {
    fetchBooks();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm({
      ...form,
      [name]: name === "quantity" ? Number(value) : value
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const url = editingId
      ? `${API}/api/books/${editingId}`
      : `${API}/api/books`;

    try {
      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      resetForm();
      fetchBooks();
    } catch (error) {
      alert(error.message);
    }
  }

  function handleEdit(book) {
    setEditingId(book.id);

    setForm({
      title: book.title,
      author: book.author,
      category: book.category,
      quantity: book.quantity
    });
  }

  async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this book?")) {
      return;
    }

    try {
      const response = await fetch(`${API}/api/books/${id}`, {
        method: "DELETE"
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      fetchBooks();
    } catch (error) {
      alert(error.message);
    }
  }

  function resetForm() {
    setEditingId(null);
    setForm({
      title: "",
      author: "",
      category: "",
      quantity: 1
    });
  }

  const filteredBooks = books.filter((book) =>
    `${book.title} ${book.author} ${book.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const totalCopies = books.reduce(
    (total, book) => total + book.quantity,
    0
  );

  return (
    <div className="container">
      <header>
        <h1>Library Management System</h1>
        <p>Manage your library books easily.</p>
      </header>

      <section className="stats">
        <div className="stat-card">
          <h3>Total Book Titles</h3>
          <h2>{books.length}</h2>
        </div>

        <div className="stat-card">
          <h3>Total Copies</h3>
          <h2>{totalCopies}</h2>
        </div>
      </section>

      <section className="form-section">
        <h2>{editingId ? "Update Book" : "Add New Book"}</h2>

        <form onSubmit={handleSubmit}>
          <input
            name="title"
            placeholder="Book title"
            value={form.title}
            onChange={handleChange}
            required
          />

          <input
            name="author"
            placeholder="Author name"
            value={form.author}
            onChange={handleChange}
            required
          />

          <input
            name="category"
            placeholder="Category"
            value={form.category}
            onChange={handleChange}
            required
          />

          <input
            name="quantity"
            type="number"
            min="0"
            placeholder="Quantity"
            value={form.quantity}
            onChange={handleChange}
            required
          />

          <button type="submit">
            {editingId ? "Update Book" : "Add Book"}
          </button>

          {editingId && (
            <button type="button" onClick={resetForm}>
              Cancel
            </button>
          )}
        </form>
      </section>

      <section className="table-section">
        <h2>All Books</h2>

        <input
          placeholder="Search books..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Author</th>
                <th>Category</th>
                <th>Quantity</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredBooks.map((book) => (
                <tr key={book.id}>
                  <td>{book.id}</td>
                  <td>{book.title}</td>
                  <td>{book.author}</td>
                  <td>{book.category}</td>
                  <td>{book.quantity}</td>
                  <td>
                    <button onClick={() => handleEdit(book)}>
                      Edit
                    </button>

                    <button
                      className="delete"
                      onClick={() => handleDelete(book.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}

              {filteredBooks.length === 0 && (
                <tr>
                  <td colSpan="6">No books found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default App;