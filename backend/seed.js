import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import connectDB from './config/db.js';
import User from './models/User.js';
import SwapRequest from './models/SwapRequest.js';
import Review from './models/Review.js';

const samples = [
 ['Ava Chen','ava@example.com','San Francisco','Product designer who loves sharing creative workflows.',['UI Design','Figma'],['JavaScript','Photography']],
 ['Noah Williams','noah@example.com','Austin','Frontend engineer, weekend guitarist.',['JavaScript','React'],['Guitar','Spanish']],
 ['Mia Patel','mia@example.com','London','Illustrator and curious language learner.',['Illustration','Watercolor'],['Figma','Yoga']],
 ['Ethan Brooks','ethan@example.com','Toronto','I teach guitar and music theory for all levels.',['Guitar','Music Theory'],['React','Cooking']],
 ['Sofia Garcia','sofia@example.com','Madrid','Spanish teacher and home chef.',['Spanish','Cooking'],['Photography','UI Design']],
 ['Liam O’Connor','liam@example.com','Dublin','Photographer focused on portraits and street photography.',['Photography','Video Editing'],['Python','Guitar']],
 ['Zara Khan','zara@example.com','Dubai','Python developer and data enthusiast.',['Python','Data Analysis'],['Illustration','Spanish']],
 ['Oliver Smith','oliver@example.com','Melbourne','Yoga instructor with a background in design.',['Yoga','Figma'],['Cooking','JavaScript']],
 ['Amara Okafor','amara@example.com','Lagos','Avid cook and community organizer.',['Cooking','Public Speaking'],['Music Theory','Python']],
 ['Kai Nakamura','kai@example.com','Tokyo','Software developer and watercolor hobbyist.',['React','Watercolor'],['Public Speaking','Video Editing']]
];
try {
 await connectDB(); await Promise.all([User.deleteMany({}), SwapRequest.deleteMany({}), Review.deleteMany({})]);
 const password = await bcrypt.hash('SkillSwap123!', 12);
 const users = await User.insertMany(samples.map(([name,email,location,bio,offers,wants], i) => ({ name,email,location,bio,password,skillsOffered: offers.map((n,j)=>({name:n,level:['Beginner','Intermediate','Expert'][(i+j)%3],description:`Friendly ${n} lessons tailored to your goals.`})),skillsWanted:wants.map((n,j)=>({name:n,level:['Beginner','Intermediate'][(i+j)%2]})) })));
 const swaps = await SwapRequest.insertMany([
  {sender:users[0]._id,receiver:users[1]._id,skillOffered:'UI Design',skillRequested:'React',message:'Would love to learn React components.',status:'accepted'},
  {sender:users[3]._id,receiver:users[4]._id,skillOffered:'Guitar',skillRequested:'Spanish',message:'Let’s practice together!',status:'completed'},
  {sender:users[6]._id,receiver:users[2]._id,skillOffered:'Python',skillRequested:'Illustration',message:'Interested in a skill swap.',status:'pending'},
  {sender:users[8]._id,receiver:users[9]._id,skillOffered:'Cooking',skillRequested:'React',message:'Happy to exchange recipes for coding tips.',status:'completed'}
 ]);
 await Review.insertMany([{reviewer:users[3]._id,reviewedUser:users[4]._id,swapRequest:swaps[1]._id,rating:5,comment:'A wonderful, patient teacher!'}, {reviewer:users[4]._id,reviewedUser:users[3]._id,swapRequest:swaps[1]._id,rating:5,comment:'Great guitar session and great company.'}, {reviewer:users[8]._id,reviewedUser:users[9]._id,swapRequest:swaps[3]._id,rating:4,comment:'Clear explanations and a fun exchange.'}]);
 for (const user of users) { const stats = await Review.aggregate([{ $match:{reviewedUser:user._id} },{ $group:{_id:null,average:{$avg:'$rating'},count:{$sum:1}} }]); if(stats[0]) await User.updateOne({_id:user._id},{$set:{averageRating:stats[0].average,totalReviews:stats[0].count}}); }
 console.log('Seeded 10 users. Demo password for all: SkillSwap123!');
} catch (error) { console.error(error); process.exitCode=1; } finally { await mongoose.disconnect(); }
