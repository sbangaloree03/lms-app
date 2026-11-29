// Demo data: run with `npm run db:seed` (also runs automatically after `prisma migrate dev`)
// Logins (password for both: password123)
//   instructor@lms.com  (INSTRUCTOR)
//   student@lms.com     (STUDENT)
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash("password123", 10);

  const instructor = await prisma.user.upsert({
    where: { email: "instructor@lms.com" },
    update: {},
    create: { name: "Dr. Priya Rao", email: "instructor@lms.com", password, role: "INSTRUCTOR" },
  });
  await prisma.user.upsert({
    where: { email: "student@lms.com" },
    update: {},
    create: { name: "Demo Student", email: "student@lms.com", password, role: "STUDENT" },
  });

  const exists = await prisma.course.findFirst({ where: { title: "JavaScript Fundamentals" } });
  if (exists) return console.log("Seed data already present");

  await prisma.course.create({
    data: {
      title: "JavaScript Fundamentals",
      description: "Variables, functions, arrays, objects and the DOM, with hands-on exercises.",
      instructorId: instructor.id,
      lectures: {
        create: [
          { title: "Introduction to JavaScript", videoUrl: "https://www.youtube.com/watch?v=W6NZfCO5SIk" },
          { title: "Functions and Scope", videoUrl: "https://www.youtube.com/watch?v=N8ap4k_1QEQ" },
        ],
      },
      assignments: {
        create: [
          {
            title: "Build a calculator",
            description: "Create a calculator using HTML, CSS and JavaScript. Upload a ZIP or PDF.",
            dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
          },
        ],
      },
      quizzes: {
        create: [
          {
            title: "JS Basics Quiz",
            questions: {
              create: [
                { text: "Which keyword declares a constant?", options: ["var", "let", "const", "static"], correctIndex: 2 },
                { text: "typeof [] returns?", options: ["array", "object", "list", "undefined"], correctIndex: 1 },
                { text: "Which method adds an item to the end of an array?", options: ["push()", "pop()", "shift()", "add()"], correctIndex: 0 },
              ],
            },
          },
        ],
      },
    },
  });
  console.log("Seed complete");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
