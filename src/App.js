"use client";

import React, { useState, useEffect } from "react";
import { Button } from "./components/ui/Button";
import { Input } from "./components/ui/Input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./components/ui/Select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./components/ui/Table";
import { Card, CardHeader, CardTitle, CardContent } from "./components/ui/Card";
import { Trash2, CheckCircle } from "lucide-react";

export default function LibraryManager() {
  const [books, setBooks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("books")) || [];
    } catch (e) {
      console.error("Error loading books from localStorage:", e);
      return [];
    }
  });

  const [borrowedBooks, setBorrowedBooks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("borrowedBooks")) || [];
    } catch (e) {
      console.error("Error loading borrowedBooks from localStorage:", e);
      return [];
    }
  });

  const [bookForm, setBookForm] = useState({
    title: "",
    author: "",
    copies: "",
    isbn: "",
  });

  const [borrowForm, setBorrowForm] = useState({
    bookId: "",
    borrowerName: "",
    borrowDays: "",
    borrowDate: new Date().toISOString().split("T")[0],
  });

  useEffect(() => {
    localStorage.setItem("books", JSON.stringify(books));
  }, [books]);

  useEffect(() => {
    localStorage.setItem("borrowedBooks", JSON.stringify(borrowedBooks));
  }, [borrowedBooks]);

  const handleAddBook = (e) => {
    e.preventDefault();
    const newBook = {
      id: Date.now(),
      ...bookForm,
      copies: parseInt(bookForm.copies),
      availableCopies: parseInt(bookForm.copies),
    };
    setBooks([...books, newBook]);
    setBookForm({ title: "", author: "", copies: "", isbn: "" });
  };

  const handleBorrowBook = (e) => {
    e.preventDefault();
    const book = books.find((b) => b.id === parseInt(borrowForm.bookId));
    if (!book) {
      alert("Please select a valid book.");
      return;
    }
    if (book.availableCopies <= 0) {
      alert("No copies available to borrow.");
      return;
    }

    const borrowRecord = {
      id: Date.now(),
      bookId: book.id,
      bookTitle: book.title,
      borrower: borrowForm.borrowerName,
      borrowDate: borrowForm.borrowDate,
      days: parseInt(borrowForm.borrowDays),
      returned: false,
    };

    setBooks((prevBooks) =>
      prevBooks.map((b) =>
        b.id === book.id
          ? { ...b, availableCopies: b.availableCopies - 1 }
          : b
      )
    );
    setBorrowedBooks((prevBorrowedBooks) => [
      ...prevBorrowedBooks,
      borrowRecord,
    ]);
    setBorrowForm({
      bookId: "",
      borrowerName: "",
      borrowDays: "",
      borrowDate: new Date().toISOString().split("T")[0],
    });
  };

  const deleteBook = (id) => {
    if (window.confirm("Are you sure you want to delete this book?")) {
      setBooks(books.filter((book) => book.id !== id));
    }
  };

  const returnBook = (id) => {
    const record = borrowedBooks.find((r) => r.id === id);
    if (record) {
      setBorrowedBooks((prevBorrowedBooks) =>
        prevBorrowedBooks.map((r) =>
          r.id === id ? { ...r, returned: true } : r
        )
      );
      setBooks((prevBooks) =>
        prevBooks.map((b) =>
          b.id === record.bookId
            ? { ...b, availableCopies: b.availableCopies + 1 }
            : b
        )
      );
    }
  };

  const calculateFine = (borrowDate, days) => {
    const dueDate = new Date(borrowDate);
    dueDate.setDate(dueDate.getDate() + parseInt(days));
    const today = new Date();
    return today > dueDate
      ? Math.ceil((today - dueDate) / (1000 * 60 * 60 * 24)) * 1
      : 0;
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-center mb-8 text-teal-600">
        My Library Manager
      </h1>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Add New Book</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddBook} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                placeholder="Book Title"
                value={bookForm.title}
                onChange={(e) =>
                  setBookForm({ ...bookForm, title: e.target.value })
                }
                required
              />
              <Input
                placeholder="Author"
                value={bookForm.author}
                onChange={(e) =>
                  setBookForm({ ...bookForm, author: e.target.value })
                }
                required
              />
              <Input
                type="number"
                placeholder="Number of Copies"
                value={bookForm.copies}
                onChange={(e) =>
                  setBookForm({ ...bookForm, copies: e.target.value })
                }
                required
                min="1"
              />
              <Input
                placeholder="ISBN"
                value={bookForm.isbn}
                onChange={(e) =>
                  setBookForm({ ...bookForm, isbn: e.target.value })
                }
                required
              />
            </div>
            <Button type="submit" className="bg-teal-600 hover:bg-teal-700">
              Add Book
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Borrow Book</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleBorrowBook} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Select
                value={borrowForm.bookId}
                onValueChange={(value) =>
                  setBorrowForm({ ...borrowForm, bookId: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Book" />
                </SelectTrigger>
                <SelectContent>
                  {books
                    .filter((book) => book.availableCopies > 0)
                    .map((book) => (
                      <SelectItem key={book.id} value={book.id.toString()}>
                        {book.title} ({book.availableCopies} available)
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              <Input
                placeholder="Borrower Name"
                value={borrowForm.borrowerName}
                onChange={(e) =>
                  setBorrowForm({ ...borrowForm, borrowerName: e.target.value })
                }
                required
              />
              <Input
                type="number"
                placeholder="Number of Days"
                value={borrowForm.borrowDays}
                onChange={(e) =>
                  setBorrowForm({ ...borrowForm, borrowDays: e.target.value })
                }
                required
                min="1"
              />
              <Input
                type="date"
                value={borrowForm.borrowDate}
                onChange={(e) =>
                  setBorrowForm({ ...borrowForm, borrowDate: e.target.value })
                }
                required
              />
            </div>
            <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
              Borrow Book
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Books Inventory */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Books Inventory</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Author</TableHead>
                <TableHead>ISBN</TableHead>
                <TableHead>Available Copies</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {books.map((book) => (
                <TableRow key={book.id}>
                  <TableCell>{book.title}</TableCell>
                  <TableCell>{book.author}</TableCell>
                  <TableCell>{book.isbn}</TableCell>
                  <TableCell>
                    {book.availableCopies}/{book.copies}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      onClick={() => deleteBook(book.id)}
                      className="text-red-500 hover:bg-red-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Borrowed Books */}
      <Card>
        <CardHeader>
          <CardTitle>Borrowed Books</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Borrower</TableHead>
                <TableHead>Book Title</TableHead>
                <TableHead>Borrow Date</TableHead>
                <TableHead>Return Due</TableHead>
                <TableHead>Fine</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {borrowedBooks.map((record) => (
                <TableRow key={record.id}>
                  <TableCell>{record.borrower}</TableCell>
                  <TableCell>{record.bookTitle}</TableCell>
                  <TableCell>{record.borrowDate}</TableCell>
                  <TableCell>
                    {new Date(record.borrowDate)
                      .toISOString()
                      .split("T")[0]}
                  </TableCell>
                  <TableCell>
                    ₹{calculateFine(record.borrowDate, record.days)}
                  </TableCell>
                  <TableCell>
                    {!record.returned ? (
                      <Button
                        variant="ghost"
                        onClick={() => returnBook(record.id)}
                        className="text-green-500 hover:bg-green-100"
                      >
                        <CheckCircle className="w-4 h-4" />
                      </Button>
                    ) : (
                      "Returned"
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
