// Integration-test setup: point Payload at the separate test database.
import 'dotenv/config'

if (!process.env.TEST_DATABASE_URL) {
  throw new Error(
    'TEST_DATABASE_URL is not set. Integration tests need their own database so they never touch real data.',
  )
}

process.env.DATABASE_URL = process.env.TEST_DATABASE_URL
process.env.PAYLOAD_SECRET ||= 'test-only-secret-not-used-in-production'
