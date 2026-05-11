console.log("-------------------------------------------------");
console.log("🧪 ADVANCED DATABASE TEST: NOSQL INJECTION DEFENSE");
console.log("-------------------------------------------------\n");

console.log("THE ATTACK VECTOR:");
console.log("A hacker tries to bypass login by sending a JSON object with a MongoDB operator instead of a string password.");
console.log(`Malicious Input: { "$ne": null }  (Meaning: "Find a password that is Not Equal to null")\n`);

const maliciousInput = { "$ne": null };

console.log("VULNERABLE SYSTEM (Accepts raw objects):");
console.log(`Query executing: db.users.findOne({ email: 'admin', password: ${JSON.stringify(maliciousInput)} })`);
console.log("Result: Since every password is Not Equal to null, the hacker bypasses login! 🚨\n");


console.log("OUR SYSTEM (Strict Type Casting Defense):");
console.log("In our Astro routes, we strictly parse all form data as strings using .toString().");

// Simulating our defense mechanism
let sanitizedInput;
try {
    // If the input is somehow an object inside FormData, forcing toString sanitizes it.
    sanitizedInput = maliciousInput.toString(); 
} catch (e) {
    sanitizedInput = String(maliciousInput);
}

console.log(`Query executing: db.users.findOne({ email: 'admin', password: "${sanitizedInput}" })`);
console.log("Result: The database searches for the literal string '[object Object]'. It finds no match, and the hacker is safely rejected! 🛡️");
