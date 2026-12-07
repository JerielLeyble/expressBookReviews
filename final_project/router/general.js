const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();
const axios = require('axios');

public_users.post("/register", (req,res) => {
    const { username, password } = req.body || {};

    if (
      typeof username !== 'string' || !username.trim() ||
      typeof password !== 'string' || !password.trim()
    ) {
      return res.status(400).json({ message: 'Username and password are required.' });
    }
  
    const name = username.trim();
  
    if (users.some((user) => user.username === name)) {
      return res.status(409).json({ message: 'Username already exists.' });
    }
  
    users.push({ username: name, password });
    return res.status(201).json({ message: 'User registered successfully.' });
});

// Get the book list available in the shop
public_users.get('/',function (req, res) {
  //Write your code here
  return res.type('json').send(JSON.stringify(books, null, 2));
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn',function (req, res) {
  //Write your code here
  const { isbn } = req.params;

  if (!Object.prototype.hasOwnProperty.call(books, isbn)) {
    return res.status(404).json({ message: "Book not found." });
  }

  return res.json(books[isbn]);
});
  
// Get book details based on author
public_users.get('/author/:author',function (req, res) {
  //Write your code here
  const author = req.params.author.toLowerCase();
  const matchingBooks = Object.keys(books)
    .map((isbn) => books[isbn])
    .filter((book) => book.author.toLowerCase() === author);

  return res.json(matchingBooks);
});

// Get all books based on title
public_users.get('/title/:title',function (req, res) {
    const title = req.params.title.toLowerCase();
    const matchingBooks = Object.keys(books)
      .map((isbn) => books[isbn])
      .filter((book) => book.title.toLowerCase() === title);
  
    return res.json(matchingBooks);
});

//  Get book review
public_users.get('/review/:isbn',function (req, res) {
    const { isbn } = req.params;

    if (!Object.prototype.hasOwnProperty.call(books, isbn)) {
      return res.status(404).json({ message: "Book not found." });
    }
  
    return res.json(books[isbn].reviews);
});

module.exports.general = public_users;

async function getAllBooks(baseUrl = 'http://localhost:5000') {
  const response = await axios.get('/', {
    baseURL: baseUrl,
    timeout: 10000
  });

  return response.data;
}

async function getBookByISBN(isbn, baseUrl = 'http://localhost:5000') {
  const response = await axios.get(`/isbn/${encodeURIComponent(isbn)}`, {
    baseURL: baseUrl,
    timeout: 10000
  });

  return response.data;
}

async function getBooksByAuthor(author, baseUrl = 'http://localhost:5000') {
  const response = await axios.get(`/author/${encodeURIComponent(author)}`, {
    baseURL: baseUrl,
    timeout: 10000
  });

  return response.data;
}

async function getBooksByTitle(title, baseUrl = 'http://localhost:5000') {
  const response = await axios.get(`/title/${encodeURIComponent(title)}`, {
    baseURL: baseUrl,
    timeout: 10000
  });

  return response.data;
}

module.exports.getBooksByTitle = getBooksByTitle;

module.exports.getBooksByAuthor = getBooksByAuthor;

module.exports.getBookByISBN = getBookByISBN;

module.exports.getAllBooks = getAllBooks;
