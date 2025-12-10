const Car = require('../models/productSchema');

const getProducts = async (req, res) => {
    try{
        let cars;
        if (req.query.model) {
            cars = await Car.find({ model: { $regex: req.query.model, $options: 'i' } });
        } else {
            cars = await Car.find();
        }
        res.status(200).json({cars});
    }catch(error){
        res.status(400).json({message:error.message});
    }
}

const getProductById = async (req, res) => {
    try{
        const car = await Car.findById(req.params.id);
        res.status(200).json({car});    
    }catch(error){
        res.status(400).json({message:error.message});
    }
}

const addProduct = async (req, res) => {
    try{
        const imagePaths = req.files ? req.files.map(file => file.path) : [];
        const {model, price, description, year, seat, fuel, mileage, transmission, color, location} = req.body;
        
        const newCar = await Car.create({
            model, 
            price, 
            description, 
            year, 
            seat, 
            fuel, 
            mileage, 
            transmission, 
            color, 
            location,
            images: imagePaths
        });
        
        res.status(201).json({
            message: "Car added successfully",
            car: newCar
        });
        console.log(newCar);
    }catch(error){
        res.status(400).json({message:error.message});
        console.log(error.message);
    }
}

module.exports = {addProduct, getProducts, getProductById};