const express = require('express');
const app = express();
const cors = require('cors');
const mongoose = require('mongoose');
const multer = require('multer');
const { signup, login, addCarToMyBooks, getMyBooks } = require('./controllers/userController');
const { addProduct, getProducts, getProductById} = require('./controllers/productController');
const {authenticateJWT}=require('./controllers/auth');

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads')); // Uploads klasörünü statik olarak servis et

const storage = multer.diskStorage({
  destination: './uploads/',
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
})

const upload = multer({
  storage: storage,
  limits:{
    fileSize:1024*1024*5
  },
  fileFilter:(req,file,cb)=>{
    if(file.mimetype==='image/jpeg'||file.mimetype==='image/png'){
      cb(null,true);
    }else{
      cb(new Error('Only JPEG and PNG files are allowed!'),false);
    }
  }
});

const Db = 'mongodb+srv://asimanm024:8pfWMCqIj298xftV@rentofcar.x1fcbsc.mongodb.net/DataBase?retryWrites=true&w=majority&appName=rentOfCar'

mongoose.connect(Db)
  .then(() => console.log('MongoDB Connected'))
  .catch((err) => console.log('MongoDB Error:', err));

// Routes
app.post('/signup', signup);
app.post('/login', login);
app.post('/addProduct', authenticateJWT, upload.array('images', 5), addProduct);  
app.get('/getProducts', getProducts);
app.get('/getProductById/:id', getProductById);
app.post('/addCarToMyBooks/:userId/:carId', authenticateJWT, addCarToMyBooks);
app.get('/getMyBooks/:userId', getMyBooks);

app.listen(3000, () => {
  console.log('Server is running on port 3000');
}); 

//eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY4N2NlNjI3NDQ0NjIyOTM5MDFlYWNkNiIsImVtYWlsIjoidGVzdEBnbWFpbC5jb20iLCJpYXQiOjE3NTM1MjQ2MzksImV4cCI6MTc1MzYxMTAzOX0.BC81f3ScPKZF63C1r0AR1iTXuhzWYHJCMDbxtqnZSUo