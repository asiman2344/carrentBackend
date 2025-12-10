const User = require('../models/userSchema');
const Car = require('../models/productSchema');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

const generateToken = (user) => {
    return jwt.sign(
        { id: user._id, email: user.email },
        'secret-key', 
        { expiresIn: '1d' }
    );
};

const addCarToMyBooks = async (req, res) => {
    try{
        const { userId, carId } = req.params;
        const user = await User.findById(userId);
        if(!user){
            return res.status(404).json({ message: "user not found" });
        }
        const car = await Car.findById(carId);
        if(!car){
            return res.status(404).json({ message: "car not found" });
        }
        const isCarAlreadyInMyBooks = user.myBooks.some(book => book.product.toString() === carId);
        if(isCarAlreadyInMyBooks){
            return res.status(400).json({ message: "car already in my books" });
        }
        user.myBooks.push({ product: carId });
        await user.save();
        res.status(200).json({ message: "car added to my books" });

    }catch(error){  
        res.status(400).json({ message: error.message });
        console.log(error.message);
    }
}

const getMyBooks = async (req, res) => {
    try{
        const { userId } = req.params;
        const user = await User.findById(userId);
        if(!user){
            return res.status(404).json({ message: "user not found" });
        }
        const myBooks = user.myBooks;
        res.status(200).json({ myBooks });
    }catch(err){
        res.status(400).json({ message: err.message });
        console.log(err.message);
    }
}

const signup = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const newUser = await User.create({ name, email, password });
        
        const token = generateToken(newUser);
        
        res.status(201).json({ 
            message: "user created successfully", 
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email
            },
            token 
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
        console.log(error.message);
    }
};

const login = async (req, res) => {
    try{
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if(!user){
            return res.status(401).json({ message: "user not found" });
        }
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if(!isPasswordValid){
            return res.status(401).json({ message: "invalid password" });
        }
        const token = generateToken(user);
        res.status(200).json({ message: "login successful", user: {
            id: user._id,
            name: user.name,
            email: user.email
        }, token });

    }catch(error){
        res.status(400).json({ message: error.message });
        console.log(error.message);
    }
}

module.exports = { signup, login, addCarToMyBooks, getMyBooks }; 