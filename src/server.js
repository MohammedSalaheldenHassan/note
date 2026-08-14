import app from "./app.js";
import { connectDB } from "./config/db.js";

const port = 8080;

const startServer = async () => {
  try{
    await connectDB();
    app.listen(port , ()=>{
      console.log(`server running into http://localhost:${port}`);
    });
  }catch(e){
    console.error(e),
    console.log(`internal server error ${e}`);
  }
}

startServer();