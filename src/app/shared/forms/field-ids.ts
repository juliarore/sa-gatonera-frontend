export function fieldIds(prefix: string) {
  const fieldId = (name: string) => `${prefix}-${name}`;
  const errorId = (name: string) => `${fieldId(name)}-error`;
  const describedBy = (errors: Partial<Record<string, string>>, name: string) =>
    errors[name] ? errorId(name) : null;
  return { fieldId, errorId, describedBy };
}
