export type FormState = {
  error: string | null;
  message?: string | null;
  values?: { name?: string; email?: string };
};