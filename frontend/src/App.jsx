
import { useEffect, useState } from "react";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL;

function App() {
    const [books, setBooks] = useState([]);
    const [search, setSearch] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);

    const [form, setForm] = useState({
        title: "",
        author: "",
        category: "",
        quantity: 1
    });

    // FETCH BOOKS
    const fetchBooks = async () => {
        try {
            setLoading(true);

            const response = await fetch(
                `${API_URL}/api/books`
            );

            if (!response.ok) {
                throw new Error("Unable to fetch books");
            }

            const data = await response.json();

            setBooks(data);

        } catch (error) {
            alert(error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBooks();
    }, []);

    // HANDLE INPUT
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm({
            ...form,
            [name]:
                name === "quantity"
                    ? Number(value)
                    : value
        });
    };

    // ADD OR UPDATE
    const handleSubmit = async (e) => {
        e.preventDefault();

        const method = editingId ? "PUT" : "POST";

        const url = editingId
            ? `${API_URL}/api/books/${editingId}`
            : `${API_URL}/api/books`;

        try {
            const response = await fetch(url, {
                method,
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(form)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            alert(data.message);

            resetForm();

            fetchBooks();

        } catch (error) {
            alert(error.message);
        }
    };

    // RESET FORM
    const resetForm = () => {
        setForm({
            title: "",
            author: "",
            category: "",
            quantity: 1
        });

        setEditingId(null);
    };

    // EDIT BOOK
    const handleEdit = (book) => {
        setEditingId(book.id);

        setForm({
            title: book.title,
            author: book.author,
            category: book.category,
            quantity: book.quantity
        });

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    // DELETE BOOK
    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this book?"
        );

        if (!confirmDelete) return;

        try {
            const response = await fetch(
                `${API_URL}/api/books/${id}`,
                {
                    method: "DELETE"
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            alert(data.message);

            if (editingId === id) {
                resetForm();
            }

            fetchBooks();

        } catch (error) {
            alert(error.message);
        }
    };

    // SEARCH
    const filteredBooks = books.filter((book) =>
        `${book.title} ${book.author} ${book.category}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    // TOTAL COPIES
    const totalQuantity = books.reduce(
        (total, book) => total + book.quantity,
        0
    );

    return (
        <div className="container">

            <header className="header">
                <div>
                    <h1>Library Management System</h1>
                    <p>Manage your library books easily.</p>
                </div>
            </header>

            {/* DASHBOARD */}
            <section className="stats">

                <div className="stat-card">
                    <h3>Total Book Titles</h3>
                    <h2>{books.length}</h2>
                </div>

                <div className="stat-card">
                    <h3>Total Copies</h3>
                    <h2>{totalQuantity}</h2>
                </div>

            </section>

            {/* FORM */}
            <section className="form-section">

                <h2>
                    {editingId
                        ? "Update Book"
                        : "Add New Book"}
                </h2>

                <form onSubmit={handleSubmit}>

                    <input
                        type="text"
                        name="title"
                        placeholder="Book Title"
                        value={form.title}
                        onChange={handleChange}
                        required
                    />

                    <input
                        type="text"
                        name="author"
                        placeholder="Author Name"
                        value={form.author}
                        onChange={handleChange}
                        required
                    />

                    <input
                        type="text"
                        name="category"
                        placeholder="Category"
                        value={form.category}
                        onChange={handleChange}
                        required
                    />

                    <input
                        type="number"
                        name="quantity"
                        placeholder="Quantity"
                        min="0"
                        value={form.quantity}
                        onChange={handleChange}
                        required
                    />

                    <button type="submit">
                        {editingId
                            ? "Update Book"
                            : "Add Book"}
                    </button>

                    {editingId && (
                        <button
                            type="button"
                            className="cancel"
                            onClick={resetForm}
                        >
                            Cancel
                        </button>
                    )}

                </form>

            </section>

            {/* BOOK LIST */}
            <section className="books-section">

                <h2>All Books</h2>

                <input
                    className="search"
                    type="text"
                    placeholder="Search title, author or category..."
                    value={search}
                    onChange={(e) =>
                        setSearch(e.target.value)
                    }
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

                            {loading ? (
                                <tr>
                                    <td colSpan="6">
                                        Loading books...
                                    </td>
                                </tr>
                            ) : filteredBooks.length > 0 ? (

                                filteredBooks.map((book) => (

                                    <tr key={book.id}>

                                        <td>{book.id}</td>
                                        <td>{book.title}</td>
                                        <td>{book.author}</td>
                                        <td>{book.category}</td>
                                        <td>{book.quantity}</td>

                                        <td>
                                            <button
                                                className="edit"
                                                onClick={() =>
                                                    handleEdit(book)
                                                }
                                            >
                                                Edit
                                            </button>

                                            <button
                                                className="delete"
                                                onClick={() =>
                                                    handleDelete(book.id)
                                                }
                                            >
                                                Delete
                                            </button>
                                        </td>

                                    </tr>

                                ))

                            ) : (

                                <tr>
                                    <td colSpan="6">
                                        No books found.
                                    </td>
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
