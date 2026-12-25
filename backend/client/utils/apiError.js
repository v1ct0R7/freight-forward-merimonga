// throw this in a controller to answer with a status and a code
export default class ApiError extends Error {
  constructor(status, code, fieldErrors) {
    super(code);
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}
