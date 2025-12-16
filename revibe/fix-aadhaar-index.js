// Script to fix aadhaar index - make it sparse to allow multiple null values
// Run this in MongoDB shell or using mongosh

db.users.dropIndex("aadhaar_1");
db.users.createIndex({ aadhaar: 1 }, { unique: true, sparse: true });

console.log("Aadhaar index updated to sparse: true");
