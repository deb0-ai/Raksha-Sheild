import { AxiosError } from "axios";

/**
 * Extracts a human-readable error message from backend response objects.
 * Handles:
 * 1. Backend validation errors array (FastAPI RequestValidationError -> data.errors)
 * 2. Custom API exception message field (FastAPI APIException -> message)
 * 3. Standard FastAPI/Starlette detail field (HTTPException -> detail)
 * 4. Fallback messages and standard JS Error instances
 */
export const extractErrorMessage = (err: unknown, defaultMessage: string): string => {
  const axiosError = err as AxiosError;
  if (!axiosError || !axiosError.isAxiosError || !axiosError.response) {
    if (err instanceof Error) return err.message;
    return defaultMessage;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const data = axiosError.response.data as any;
  if (!data) return defaultMessage;

  // 1. Check for custom validation errors list
  if (data.data?.errors && Array.isArray(data.data.errors) && data.data.errors.length > 0) {
    return data.data.errors.join("\n");
  }

  // 2. Check for backend APIException/General Exception message
  if (typeof data.message === "string" && data.message.trim() !== "") {
    return data.message;
  }

  // 3. Check for standard FastAPI detail
  if (data.detail) {
    if (typeof data.detail === "string") {
      return data.detail;
    }
    if (Array.isArray(data.detail)) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return data.detail.map((e: any) => {
        const field = e.loc ? e.loc.filter((l: unknown) => l !== "body").join(".") : "field";
        return `[${field}]: ${e.msg}`;
      }).join("\n");
    }
  }

  return defaultMessage;
};
