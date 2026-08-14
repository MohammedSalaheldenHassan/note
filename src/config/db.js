import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient({
  log:
    process.env.NODE_ENV === "development"
      ? ["query", "error", "warn"]
      : ["error"],
});

const connectDB = async () => {
  try{
    await prisma.$connect();
    console.log('Database connected successfully with prisma');
  }catch(e){
    console.error(e);
    console.log('Database connection error with prisma')
  }
}

const disConnectDB = () => {
  prisma.$disconnect();
  console.log('database connection disconnected');
}

export {prisma, connectDB, disConnectDB};