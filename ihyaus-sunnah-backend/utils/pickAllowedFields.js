export const pickAllowedFields = (input = {}, allowedFields = []) =>
  Object.fromEntries(
    Object.entries(input).filter(([key]) => allowedFields.includes(key))
  );
