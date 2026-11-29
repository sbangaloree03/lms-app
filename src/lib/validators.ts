// Zod schemas: shared by the client forms AND the API routes,
// so the same rules are checked in the browser and on the server.
import { z, type ZodError } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["STUDENT", "INSTRUCTOR"]),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export const courseSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters"),
  description: z.string().trim().min(10, "Description must be at least 10 characters"),
});

export const lectureSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters"),
  videoUrl: z.string().trim().url("Enter a valid video URL"),
  fileUrl: z.string().trim().optional().nullable(),
});

export const assignmentSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters"),
  description: z.string().trim().min(5, "Description is too short"),
  dueDate: z.coerce.date({ errorMap: () => ({ message: "Pick a valid due date" }) }),
});

export const submissionSchema = z.object({
  fileUrl: z.string().trim().min(1, "Upload a file first"),
});

export const gradeSchema = z.object({
  grade: z.coerce.number().int().min(0, "Min 0").max(100, "Max 100"),
});

export const questionSchema = z.object({
  text: z.string().trim().min(3, "Question text is required"),
  options: z.array(z.string().trim().min(1, "Option cannot be empty")).length(4, "Give exactly 4 options"),
  correctIndex: z.coerce.number().int().min(0).max(3),
});

export const quizSchema = z.object({
  title: z.string().trim().min(2, "Quiz title must be at least 2 characters"),
  questions: z.array(questionSchema).min(1, "Add at least one question"),
});

export const attemptSchema = z.object({
  answers: z.array(z.coerce.number().int().min(-1).max(3)),
});

// Types inferred from the schemas (no need to write them twice)
export type RegisterInput = z.infer<typeof registerSchema>;
export type CourseInput = z.infer<typeof courseSchema>;
export type LectureInput = z.infer<typeof lectureSchema>;
export type AssignmentInput = z.infer<typeof assignmentSchema>;
export type QuizInput = z.infer<typeof quizSchema>;

export type FieldErrors = Record<string, string>;

// Turns a ZodError into { field: "message" } for showing under inputs
export function fieldErrors(zodError: ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of zodError.issues) {
    const key = issue.path.join(".") || "form";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
