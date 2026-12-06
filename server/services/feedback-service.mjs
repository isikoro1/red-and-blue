import { validateFeedback } from '../domain/feedback.mjs';
export function createFeedbackService(repository) {
 return { async submit(input,createdAt) {
  const value=validateFeedback(input);
  if(!value)return false;
  await repository.save(value,createdAt);
  return true;
 }};
}
