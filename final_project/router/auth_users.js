const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

const isValid = (username)=>{ //returns boolean
//write code to check is the username is valid
}

const authenticatedUser = (username,password)=>{ 
    return users.some(
        (user) => user.username === username && user.password === password
      );
    };
    
    regd_users.post('/login', (req, res) => {
      const { username, password } = req.body || {};
    
      if (
        typeof username !== 'string' || !username.trim() ||
        typeof password !== 'string' || !password.trim()
      ) {
        return res.status(400).json({ message: 'Username and password are required.' });
      }
    
      const name = username.trim();
    
      if (!authenticatedUser(name, password)) {
        return res.status(401).json({ message: 'Invalid username or password.' });
      }
    
      req.session.regenerate((err) => {
        if (err) {
          return res.status(500).json({ message: 'Could not start a login session.' });
        }
    
        const accessToken = jwt.sign({ username: name }, 'access', { expiresIn: '1h' });
        req.session.authorization = { accessToken, username: name };
    
        return res.json({ message: 'Login successful.' });
    });
}); 

//only registered users can login
regd_users.post("/login", (req,res) => {
  //Write your code here
  return res.status(300).json({message: "Yet to be implemented"});
});

// Add a book review
regd_users.put('/auth/review/:isbn', (req, res) => {
    const { isbn } = req.params;
    const { review } = req.query;
    const username = req.session?.authorization?.username;
  
    if (!username) {
      return res.status(401).json({ message: 'Please log in first.' });
    }
  
    if (!Object.prototype.hasOwnProperty.call(books, isbn)) {
      return res.status(404).json({ message: 'Book not found.' });
    }
  
    if (typeof review !== 'string' || !review.trim()) {
      return res.status(400).json({ message: 'Please provide a review.' });
    }
  
    const book = books[isbn];
    book.reviews = { ...book.reviews, [username]: review.trim() };
  
    return res.json({ message: 'Review saved successfully.', reviews: book.reviews });
  });

  regd_users.delete('/auth/review/:isbn', (req, res) => {
    const { isbn } = req.params;
    const username = req.session?.authorization?.username;
  
    if (!username) {
      return res.status(401).json({ message: 'Please log in first.' });
    }
  
    if (!Object.prototype.hasOwnProperty.call(books, isbn)) {
      return res.status(404).json({ message: 'Book not found.' });
    }
  
    const reviews = books[isbn].reviews;
    if (!Object.prototype.hasOwnProperty.call(reviews, username)) {
      return res.status(404).json({ message: 'You have no review for this book.' });
    }
  
    delete reviews[username];
    return res.json({ message: 'Review deleted successfully.', reviews });
  });
module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
