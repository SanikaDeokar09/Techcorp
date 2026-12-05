import dotenv from 'dotenv';
dotenv.config();
import bcrypt from 'bcryptjs';
import db from './src/db.js';

const employees = [
  { name: 'Harsh', email: 'harsh@techcorp.com', password: 'Employee@123' },
  { name: 'Sanika', email: 'sanika@techcorp.com', password: 'Employee@123' },
  { name: 'Sumedh', email: 'sumedh@techcorp.com', password: 'Employee@123' },
  { name: 'Riddhi', email: 'riddhi@techcorp.com', password: 'Employee@123' }
];

try {
  for (const employee of employees) {
    const hash = await bcrypt.hash(employee.password, 12);
    await db.execute(
      "INSERT INTO users(name, email, password_hash, role) VALUES(?,?,?,'employee')",
      [employee.name, employee.email, hash]
    );
    console.log(`Created employee: ${employee.email}`);
  }
} catch (error) {
  console.error('Employee creation stopped:', error.code || error.message);
} finally {
  await db.end();
}
