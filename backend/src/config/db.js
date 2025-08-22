import mongoose from 'mongoose';

export async function connectToDatabase() {
  const mongoUri = process.env.MONGO_URI ||'mongodb+srv://aryantodkar2:n2PntGlLgC3hsEQe@cluster0.afkeb1n.mongodb.net/rating_app?retryWrites=true&w=majority&appName=Cluster0';
  mongoose.set('strictQuery', true);
  await mongoose.connect(mongoUri, {
    autoIndex: true,
  });
}


