// Error dari backend: status HTTP, pesan, dan error per field (misal { title: '...' }).
export class ApiError extends Error {
  constructor(status, message, fields = {}) {
    super(message)
    this.status = status
    this.fields = fields || {}
  }
}
