import z from "zod";

export const todoSchema = z.object({
    title: z.string(),
    content: z.string()
});

export const registerUserSchema = z.object({
    username: z.string(), 
    email: z.email(), 
    password: z.string().min(8)
})

export const loginUserSchema = z.object({
    username: z.string(),  
    password: z.string().min(8)
})